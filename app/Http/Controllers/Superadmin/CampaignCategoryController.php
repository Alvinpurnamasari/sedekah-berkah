<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\CampaignCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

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

        CampaignCategory::create([
            'name' => $data['name'],
            'slug' => $this->makeUniqueSlug($data['name']),
        ]);

        return redirect()
            ->route('superadmin.campaign-categories.index')
            ->with('success', 'Kategori program berhasil ditambahkan.');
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

        $category->update([
            'name' => $data['name'],
            'slug' => $this->makeUniqueSlug(
                $data['name'],
                $category->id
            ),
        ]);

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
