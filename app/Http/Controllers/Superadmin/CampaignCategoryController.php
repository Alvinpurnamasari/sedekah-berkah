<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\CampaignCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use App\Models\LedgerAccount;

class CampaignCategoryController extends Controller
{
    /**
     * Menampilkan daftar kategori program.
     */
    public function index()
    {
        $categories = CampaignCategory::withCount('campaigns')
            ->orderBy('name')
            ->paginate(10);

        return Inertia::render('Superadmin/CampaignCategories/Index', [
            'categories' => $categories,
        ]);
    }

    /**
     * Menambahkan kategori baru.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'unique:campaign_categories,name',
            ],
        ]);
    
        DB::transaction(function () use ($data) {
            // Cari kode akun program terbesar.
            $lastCode = LedgerAccount::where('fund_group', 'program')
                ->where('account_type', 'equity')
                ->where('code', 'like', '3%')
                ->lockForUpdate()
                ->orderByDesc('code')
                ->value('code');
    
            $nextNumber = $lastCode
                ? ((int) $lastCode + 1)
                : 3001;
    
            $code = (string) $nextNumber;
    
            // Buat akun buku besar otomatis.
            $account = LedgerAccount::create([
                'code' => $code,
                'name' => 'Dana Program ' . $data['name'],
                'account_type' => 'equity',
                'fund_group' => 'program',
                'normal_balance' => 'credit',
                'description' => 'Dana yang diperuntukkan bagi program ' . $data['name'] . '.',
                'is_active' => true,
            ]);
    
            // Buat kategori dan hubungkan ke akun.
            CampaignCategory::create([
                'name' => $data['name'],
                'slug' => $this->makeUniqueSlug($data['name']),
                'ledger_account_id' => $account->id,
            ]);
        });
    
        return redirect()
            ->route('superadmin.campaign-categories.index')
            ->with('success', 'Kategori dan akun buku besar berhasil ditambahkan.');
    }

    /**
     * Mengubah nama kategori.
     */
    public function update(Request $request, int $id)
    {
        $category = CampaignCategory::findOrFail($id);
    
        $data = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('campaign_categories', 'name')
                    ->ignore($category->id),
            ],
        ]);
    
        DB::transaction(function () use ($category, $data) {
            $category->update([
                'name' => $data['name'],
                'slug' => $this->makeUniqueSlug(
                    $data['name'],
                    $category->id
                ),
            ]);
    
            // Perbarui nama akun mengikuti nama kategori.
            if ($category->ledgerAccount) {
                $category->ledgerAccount->update([
                    'name' => 'Dana Program ' . $data['name'],
                    'description' => 'Dana yang diperuntukkan bagi program ' . $data['name'] . '.',
                ]);
            }
        });
    
        return redirect()
            ->route('superadmin.campaign-categories.index')
            ->with('success', 'Kategori program berhasil diperbarui.');
    }

    /**
     * Menghapus kategori yang belum digunakan.
     */
    public function destroy(int $id)
    {
        $category = CampaignCategory::findOrFail($id);

        $deleted = DB::transaction(function () use ($category) {
            $lockedCategory = CampaignCategory::whereKey($category->id)
                ->lockForUpdate()
                ->firstOrFail();

                if ($lockedCategory->campaigns()->exists()) {
                    return false;
                }
                
                // Nonaktifkan akun buku besar agar riwayat keuangan tetap tersimpan.
                if ($lockedCategory->ledgerAccount) {
                    $lockedCategory->ledgerAccount->update([
                        'is_active' => false,
                    ]);
                }
                
                $lockedCategory->delete();

            return true;
        });

        if (!$deleted) {
            return redirect()
                ->route('superadmin.campaign-categories.index')
                ->with(
                    'error',
                    'Kategori tidak dapat dihapus karena sudah digunakan oleh program.'
                );
        }

        return redirect()
            ->route('superadmin.campaign-categories.index')
            ->with('success', 'Kategori program berhasil dihapus.');
    }

    /**
     * Membuat slug unik.
     */
    private function makeUniqueSlug(
        string $name,
        ?int $ignoreId = null
    ): string {
        $baseSlug = Str::slug($name);
        $slug = $baseSlug;
        $counter = 1;

        while (
            CampaignCategory::where('slug', $slug)
                ->when($ignoreId, function ($query) use ($ignoreId) {
                    $query->where('id', '!=', $ignoreId);
                })
                ->exists()
        ) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
    
}
