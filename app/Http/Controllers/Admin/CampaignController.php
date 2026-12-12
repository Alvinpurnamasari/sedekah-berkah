<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\CampaignCategory;
use App\Models\BeneficiaryTarget;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;
use App\Notifications\CampaignSubmitted;

class CampaignController extends Controller
{
    /**
     * Daftar seluruh program.
     */
    
public function index(Request $request)
{
    $regionId = auth()->user()->region_id;

    abort_unless(
        $regionId,
        403,
        'Akun Admin belum memiliki wilayah.'
    );

    $query = Campaign::where('region_id', $regionId)
        ->with(['category', 'beneficiaryTargets'])
        ->withSum([
            'donations as collected_amount' => function ($q) {
                $q->where('payment_status', 'paid')
                    ->where('is_simulated', false);
            }
        ], 'donation_amount')
        ->withCount([
            'donations as donor_count' => function ($q) {
                $q->where('payment_status', 'paid')
                    ->where('is_simulated', false);
            }
        ]);

    if ($request->filled('search')) {
        $search = $request->search;

        $query->where(function ($q) use ($search) {
            $q->where('title', 'like', "%{$search}%")
                ->orWhere('location', 'like', "%{$search}%");
        });
    }

    if ($request->filled('status')) {
        $query->where('status', $request->status);
    }

    $campaigns = $query
        ->latest()
        ->paginate(10)
        ->withQueryString();

    return Inertia::render('Admin/Campaigns/Index', [
        'campaigns' => $campaigns,
        'filters' => $request->only('search', 'status'),
        'statuses' => [
            'draft' => 'Draft',
            'pending_approval' => 'Menunggu Persetujuan',
            'published' => 'Dipublikasikan',
            'active' => 'Berlangsung',
            'rejected' => 'Ditolak',
            'inactive' => 'Nonaktif',
        ],
    ]);
}


    /**
     * Detail program.
     */
    
public function show(string $id)
{
    $campaign = Campaign::where('region_id', auth()->user()->region_id)
        ->with([
            'category',
            'beneficiaryTargets',
        ])
        ->withSum([
            'donations as collected_amount' => function ($query) {
                $query->where('payment_status', 'paid')
                    ->where('is_simulated', false);
            },
        ], 'donation_amount')
        ->withCount([
            'donations as donor_count' => function ($query) {
                $query->where('payment_status', 'paid')
                    ->where('is_simulated', false);
            },
        ])
        ->findOrFail($id);

    return Inertia::render('Admin/Campaigns/Show', [
        'campaign' => $campaign,
    ]);
}


    /**
     * Form tambah program.
     */
    public function create()
{
    $regionId = auth()->user()->region_id;

    abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

    return Inertia::render('Admin/Campaigns/Form', [
        'campaign' => null,
        'categories' => CampaignCategory::orderBy('name')->get(),
        'beneficiaryTargets' => BeneficiaryTarget::where('is_active', true)
            ->where(function ($query) use ($regionId) {
                $query->whereNull('region_id')
                    ->orWhere('region_id', $regionId);
            })
            ->orderBy('name')
            ->get(),
    ]);
}

    /**
     * Simpan program baru sebagai Draft.
     */
    
     
public function store(Request $request)
{
    $regionId = auth()->user()->region_id;

    abort_unless(
        $regionId,
        403,
        'Akun Admin belum memiliki wilayah.'
    );

    $data = $this->validateCampaign($request);

    $data['ledger_account_id'] = $this->resolveLedgerAccountId(
        (int) $data['category_id']
    );

    $newImagePath = null;

    try {
        $campaign = DB::transaction(function () use (
            $data,
            $request,
            &$newImagePath
        ) {
            $targetIds = $data['beneficiary_targets'];

            unset($data['beneficiary_targets'], $data['image']);

            if ($request->hasFile('image')) {
                $newImagePath = $request->file('image')
                    ->store('campaigns', 'public');

                $data['image'] = $newImagePath;
            }

            $data['slug'] = $this->makeUniqueSlug($data['title']);
            $data['status'] = 'draft';
            $data['region_id'] = auth()->user()->region_id;
            $data['submitted_by'] = auth()->id();

            $campaign = Campaign::create($data);

            $campaign->beneficiaryTargets()->sync($targetIds);

            $this->writeAuditLog(
                'campaign_created',
                $campaign,
                [
                    'title' => $campaign->title,
                    'status' => 'draft',
                    'region_id' => $campaign->region_id,
                ],
                $request
            );

            return $campaign;
        });
    } catch (\Throwable $e) {
        if ($newImagePath) {
            Storage::disk('public')->delete($newImagePath);
        }

        throw $e;
    }

    return redirect()
        ->route('admin.campaigns.index')
        ->with(
            'success',
            'Program berhasil dibuat sebagai Draft dan menunggu pemeriksaan Superadmin.'
        );
}

    /**
     * Form edit program.
     * Admin hanya boleh mengedit program Draft.
     */
    
public function edit(string $id)
{
    $regionId = auth()->user()->region_id;

    abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

    $campaign = Campaign::where('region_id', $regionId)
        ->with('beneficiaryTargets')
        ->findOrFail($id);

    abort_if(
        !in_array($campaign->status, ['draft', 'rejected'], true),
        403,
        'Admin hanya dapat mengedit program Draft atau Rejected.'
    );

    return Inertia::render('Admin/Campaigns/Form', [
        'campaign' => $campaign,
        'categories' => CampaignCategory::orderBy('name')->get(),
        'beneficiaryTargets' => BeneficiaryTarget::where('is_active', true)
            ->where(function ($query) use ($regionId) {
                $query->whereNull('region_id')
                    ->orWhere('region_id', $regionId);
            })
            ->orderBy('name')
            ->get(),
    ]);
}

 
public function update(Request $request, string $id)
{
    $regionId = auth()->user()->region_id;

    abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

    $campaign = Campaign::where('region_id', $regionId)
        ->findOrFail($id);

    abort_if(
        !in_array($campaign->status, ['draft', 'rejected'], true),
        403,
        'Admin hanya dapat mengubah program Draft atau Rejected.'
    );

    $data = $this->validateCampaign($request);

    $data['ledger_account_id'] = $this->resolveLedgerAccountId(
        (int) $data['category_id']
    );

    $oldImagePath = $campaign->image;
    $newImagePath = null;

    try {
        DB::transaction(function () use (
            $campaign,
            $data,
            $request,
            &$newImagePath
        ) {
            $targetIds = $data['beneficiary_targets'];

            unset($data['beneficiary_targets'], $data['image']);

            if ($request->hasFile('image')) {
                $newImagePath = $request->file('image')
                    ->store('campaigns', 'public');

                $data['image'] = $newImagePath;
            }

            if ($campaign->title !== $data['title']) {
                $data['slug'] = $this->makeUniqueSlug(
                    $data['title'],
                    $campaign->id
                );
            }

            unset($data['region_id'], $data['submitted_by']);

            $campaign->update($data);

            $campaign->beneficiaryTargets()->sync($targetIds);

            $this->writeAuditLog(
                'campaign_updated',
                $campaign,
                [
                    'title' => $campaign->title,
                    'status' => $campaign->status,
                ],
                $request
            );
        });
    } catch (\Throwable $e) {
        if ($newImagePath) {
            Storage::disk('public')->delete($newImagePath);
        }

        throw $e;
    }

    if ($newImagePath && $oldImagePath) {
        Storage::disk('public')->delete($oldImagePath);
    }

    return redirect()
        ->route('admin.campaigns.show', $campaign->id)
        ->with('success', 'Program Draft berhasil diperbarui.');
}

    /**
     * Validasi data program.
     */
    private function validateCampaign(Request $request): array
{
    $regionId = auth()->user()->region_id;

    abort_unless(
        $regionId,
        403,
        'Akun Admin belum memiliki wilayah.'
    );

    return $request->validate([
        'category_id' => [
            'required',
            'integer',
            'exists:campaign_categories,id',
        ],

        'title' => [
            'required',
            'string',
            'max:255',
        ],

        'description' => [
            'required',
            'string',
        ],

        'image' => [
            'nullable',
            'image',
            'mimes:jpg,jpeg,png,webp',
            'max:2048',
        ],

        'target_amount' => [
            'required',
            'integer',
            'min:5000',
        ],

        'target_beneficiaries' => [
            'required',
            'integer',
            'min:1',
        ],

        'start_date' => [
            'required',
            'date',
        ],

        'end_date' => [
            'required',
            'date',
            'after_or_equal:start_date',
        ],

        'location' => [
            'required',
            'string',
            'max:255',
        ],

        'beneficiary_targets' => [
            'required',
            'array',
            'min:1',
        ],

        'beneficiary_targets.*' => [
            'required',
            'integer',
            'distinct',
            Rule::exists('beneficiary_targets', 'id')
                ->where(function ($query) use ($regionId) {
                    $query->whereNull('region_id')
                        ->orWhere('region_id', $regionId);
                }),
        ],
    ]);
}

    /**
     * Admin mengajukan kampanye untuk persetujuan Superadmin.
     */
    
public function submitForApproval(Request $request, string $id)
{
    $regionId = auth()->user()->region_id;

    abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

    $campaign = Campaign::where('region_id', $regionId)
        ->findOrFail($id);

    abort_if(
        !in_array($campaign->status, ['draft', 'rejected'], true),
        403,
        'Hanya program Draft atau Rejected yang dapat diajukan.'
    );

    DB::transaction(function () use ($campaign, $request) {
        $campaign->update([
            'status' => 'pending_approval',
            'submitted_by' => $request->user()->id,
            'submitted_at' => now(),
            'approved_by' => null,
            'approved_at' => null,
            'rejection_reason' => null,
        ]);

        $this->writeAuditLog(
            'campaign_submitted_for_approval',
            $campaign,
            [
                'title' => $campaign->title,
                'status' => 'pending_approval',
            ],
            $request
        );
    });
    // Kirim notifikasi kepada seluruh Superadmin.
    try {
        $superadmins = \App\Models\User::whereHas('role', function ($query) {
            $query->where('name', 'superadmin');
        })->get();

        foreach ($superadmins as $superadmin) {
            $superadmin->notify(
                new CampaignSubmitted($campaign)
            );
        }
    } catch (\Throwable $e) {
        \Illuminate\Support\Facades\Log::error(
            'Gagal mengirim notifikasi pengajuan program: ' .
            $e->getMessage()
        );
    }
    return redirect()
        ->route('admin.campaigns.show', $campaign->id)
        ->with(
            'success',
            'Program berhasil diajukan dan menunggu persetujuan Superadmin.'
        );
}
/**
 * Membuat slug unik untuk kampanye.
 */
private function makeUniqueSlug(string $title, ?string $ignoreId = null): string
{
    $baseSlug = Str::slug($title);

    if (empty($baseSlug)) {
        $baseSlug = 'program';
    }

    $slug = $baseSlug;
    $counter = 1;

    while (
        Campaign::where('slug', $slug)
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

/**
 * Menentukan akun buku besar berdasarkan kategori program.
 */
/**
 * Menentukan akun buku besar berdasarkan relasi kategori.
 */
private function resolveLedgerAccountId(int $categoryId): string
{
    $category = CampaignCategory::with('ledgerAccount')
        ->findOrFail($categoryId);

    $account = $category->ledgerAccount;

    if (
        !$account ||
        !$account->is_active ||
        $account->fund_group !== 'program' ||
        $account->account_type !== 'equity'
    ) {
        throw \Illuminate\Validation\ValidationException::withMessages([
            'category_id' => 'Kategori ini belum memiliki akun buku besar yang aktif.',
        ]);
    }

    return $account->id;
}
/**
 * Mencatat aktivitas kampanye ke audit log.
 */
private function writeAuditLog(
    string $action,
    Campaign $campaign,
    array $metadata,
    Request $request
): void {
    DB::table('audit_logs')->insert([
        'user_id' => auth()->id(),
        'action' => $action,
        'entity_type' => 'campaign',
        'entity_id' => $campaign->id,
        'metadata' => json_encode($metadata),
        'ip_address' => $request->ip(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}

}
