<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Notifications\DistributionBudgetDecision;
use App\Notifications\DistributionReportDecision;

class DistributionController extends Controller
{
    public function index(Request $request)
    {
        $summary = [
            'totalActivities' => DB::table('distributions')
                ->where('is_simulated', false)
                ->count(),
        
            'totalDistributed' => (int) DB::table('distributions')
                ->where('is_simulated', false)
                ->where('status', 'completed')
                ->sum('total_cost'),
        
            'totalRecipients' => (int) DB::table('distributions')
                ->where('is_simulated', false)
                ->where('status', 'completed')
                ->sum('actual_quantity'),
        
            'pendingReports' => DB::table('distributions')
                ->where('is_simulated', false)
                ->where('report_status', 'pending')
                ->count(),
        ];

        $distributions = DB::table('distributions')
            ->leftJoin(
                'campaigns',
                'distributions.campaign_id',
                '=',
                'campaigns.id'
            )
            ->select(
                'distributions.*',
                'campaigns.title as campaign_title'
            )
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('distributions.title', 'like', "%{$search}%")
                        ->orWhere('campaigns.title', 'like', "%{$search}%")
                        ->orWhere('distributions.location', 'like', "%{$search}%");
                });
            })
            ->when($request->status, function ($query, $status) {
                $query->where('distributions.status', $status);
            })
            ->orderByDesc('distributions.created_at')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Superadmin/Distributions/Index', [
            'summary' => $summary,
            'distributions' => $distributions,
            'filters' => $request->only(['search', 'status']),
        ]);
    }



    public function create()
    {
        $campaigns = DB::table('campaigns')
            ->whereIn('status', ['active', 'published'])
            ->orderBy('title')
            ->get(['id', 'title']);
    
        $regions = DB::table('regions')
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);
    
        return Inertia::render('Superadmin/Distributions/Create', [
            'campaigns' => $campaigns,
            'regions' => $regions,
        ]);
    }
    

    public function store(Request $request)
    {
        $validated = $request->validate([
            'campaign_id' => ['required', 'exists:campaigns,id'],
            'region_id' => [
                'required',
                'uuid',
                'exists:regions,id,is_active,1',
            ],
            'title' => ['required', 'string', 'max:255'],
            'distribution_date' => ['required', 'date'],
            'location' => ['required', 'string', 'max:255'],
            'planned_quantity' => ['required', 'integer', 'min:1'],
        ]);
    
        $campaignValid = DB::table('campaigns')
            ->where('id', $validated['campaign_id'])
            ->whereIn('status', ['active', 'published'])
            ->where(function ($query) use ($validated) {
                $query->whereNull('region_id')
                    ->orWhere('region_id', $validated['region_id']);
            })
            ->exists();

        abort_unless(
            $campaignValid,
            422,
            'Campaign tidak aktif atau tidak sesuai dengan wilayah penyaluran.'
        );
        DB::transaction(function () use ($validated, $request) {
            $id = (string) \Illuminate\Support\Str::uuid();
    
            DB::table('distributions')->insert([
                'id' => $id,
                'campaign_id' => $validated['campaign_id'],
                'region_id' => $validated['region_id'],
                'title' => $validated['title'],
                'distribution_date' => $validated['distribution_date'],
                'location' => $validated['location'],
                'planned_quantity' => $validated['planned_quantity'],
                'actual_quantity' => 0,
                'total_cost' => 0,
                'is_simulated' => false,
                'status' => 'planned',
                'report_status' => 'draft',
                'created_by' => auth()->id(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
    
            DB::table('audit_logs')->insert([
                'user_id' => auth()->id(),
                'action' => 'distribution_created',
                'entity_type' => 'distribution',
                'entity_id' => $id,
                'metadata' => json_encode([
                    'title' => $validated['title'],
                    'campaign_id' => $validated['campaign_id'],
                    'region_id' => $validated['region_id'],
                    'location' => $validated['location'],
                ]),
                'ip_address' => $request->ip(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });
    
        return redirect()
            ->route('superadmin.distributions.index')
            ->with('success', 'Rencana penyaluran berhasil dibuat.');
    }
    

public function show(string $id)
{
    $distribution = DB::table('distributions')
        ->leftJoin(
            'campaigns',
            'distributions.campaign_id',
            '=',
            'campaigns.id'
        )
        ->where('distributions.id', $id)
        ->select(
            'distributions.*',
            'campaigns.title as campaign_title'
        )
        ->first();

    abort_if(!$distribution, 404);

    $expenses = DB::table('expenses')
        ->where('distribution_id', $id)
        ->orderByDesc('created_at')
        ->get();

    $documents = DB::table('distribution_documents')
        ->where('distribution_id', $id)
        ->orderByDesc('created_at')
        ->get();
    
    $realExpenses = $expenses->filter(function ($expense) {
        return !(bool) $expense->is_simulated;
    });

    $paidExpenses = $realExpenses
        ->where('approval_status', 'approved')
        ->where('payment_status', 'paid');

    $paidTotal = (int) $paidExpenses->sum('amount');

    $approvedBudget = (int) ($distribution->approved_budget ?? 0);

    $expenseSummary = [
        'total' => (int) $realExpenses->sum('amount'),

        'approved' => (int) $realExpenses
            ->where('approval_status', 'approved')
            ->sum('amount'),

        'pending' => (int) $realExpenses
            ->where('approval_status', 'pending')
            ->sum('amount'),

        'paid' => $paidTotal,

        'remainingBudget' => max(0, $approvedBudget - $paidTotal),
    ];

    // Pastikan nilai biaya aktual yang dikirim ke halaman
    // sesuai dengan pengeluaran nyata yang sudah dibayar.
    $distribution->total_cost = $paidTotal;


    return Inertia::render('Superadmin/Distributions/Show', [
        'distribution' => $distribution,
        'expenses' => $expenses,
        'expenseSummary' => $expenseSummary,
        'documents' => $documents,
    ]);
}


    /**
     * Menyetujui pengajuan anggaran penyaluran.
     */
    public function approveBudget(Request $request, string $id)
    {
        $validated = $request->validate([
            'approved_budget' => ['required', 'integer', 'min:1'],
        ]);

        $distribution = DB::transaction(function () use ($validated, $id, $request) {
            $distribution = DB::table('distributions')
                ->where('id', $id)
                ->lockForUpdate()
                ->first();

            abort_if(!$distribution, 404);

            abort_if(
                (bool) $distribution->is_simulated,
                403,
                'Data simulasi tidak dapat disetujui.'
            );

            abort_if(
                $distribution->budget_status !== 'pending',
                403,
                'Pengajuan anggaran tidak sedang menunggu pemeriksaan.'
            );

            abort_if(
                (int) $validated['approved_budget'] >
                (int) $distribution->requested_budget,
                422,
                'Anggaran yang disetujui tidak boleh melebihi anggaran yang diajukan.'
            );

            DB::table('distributions')
                ->where('id', $id)
                ->update([
                    'budget_status' => 'approved',
                    'approved_budget' => $validated['approved_budget'],
                    'budget_reviewed_by' => auth()->id(),
                    'budget_reviewed_at' => now(),
                    'budget_revision_note' => null,
                    'updated_at' => now(),
                ]);

            DB::table('audit_logs')->insert([
                'user_id' => auth()->id(),
                'action' => 'distribution_budget_approved',
                'entity_type' => 'distribution',
                'entity_id' => $id,
                'metadata' => json_encode([
                    'requested_budget' => $distribution->requested_budget,
                    'approved_budget' => $validated['approved_budget'],
                    'previous_status' => 'pending',
                    'new_status' => 'approved',
                ]),
                'ip_address' => $request->ip(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            return $distribution;
        });
        $this->notifyBudgetApplicant(
            $distribution,
            'approved',
            (int) $validated['approved_budget']
        );
        return redirect()
            ->route('superadmin.distributions.show', $id)
            ->with('success', 'Anggaran penyaluran berhasil disetujui.');
    }

    /**
     * Menolak pengajuan anggaran penyaluran.
     */
    public function rejectBudget(Request $request, string $id)
    {
        $validated = $request->validate([
            'revision_note' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        return $this->reviewBudget(
            $id,
            'rejected',
            $validated['revision_note'],
            'distribution_budget_rejected',
            'Pengajuan anggaran berhasil ditolak.'
        );
    }

    /**
     * Meminta Admin merevisi pengajuan anggaran.
     */
    public function requestBudgetRevision(Request $request, string $id)
    {
        $validated = $request->validate([
            'revision_note' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        return $this->reviewBudget(
            $id,
            'revision',
            $validated['revision_note'],
            'distribution_budget_revision_requested',
            'Pengajuan anggaran dikembalikan kepada Admin untuk direvisi.'
        );
    }

    /**
     * Menyimpan hasil penolakan atau permintaan revisi.
     */
    private function reviewBudget(
        string $id,
        string $newStatus,
        string $note,
        string $action,
        string $message
    ) {
        $distribution = DB::transaction(function () use ($id, $newStatus, $note, $action) {
            $distribution = DB::table('distributions')
                ->where('id', $id)
                ->lockForUpdate()
                ->first();

            abort_if(!$distribution, 404);

            abort_if(
                (bool) $distribution->is_simulated,
                403,
                'Data simulasi tidak dapat diperiksa.'
            );

            abort_if(
                $distribution->budget_status !== 'pending',
                403,
                'Pengajuan anggaran tidak sedang menunggu pemeriksaan.'
            );

            DB::table('distributions')
                ->where('id', $id)
                ->update([
                    'budget_status' => $newStatus,
                    'approved_budget' => null,
                    'budget_reviewed_by' => auth()->id(),
                    'budget_reviewed_at' => now(),
                    'budget_revision_note' => $note,
                    'updated_at' => now(),
                ]);

            DB::table('audit_logs')->insert([
                'user_id' => auth()->id(),
                'action' => $action,
                'entity_type' => 'distribution',
                'entity_id' => $id,
                'metadata' => json_encode([
                    'title' => $distribution->title,
                    'requested_budget' => $distribution->requested_budget,
                    'previous_status' => 'pending',
                    'new_status' => $newStatus,
                    'note' => $note,
                ]),
                'ip_address' => request()->ip(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            return $distribution;
        });
        $this->notifyBudgetApplicant(
            $distribution,
            $newStatus,
            null,
            $note
        );
        return redirect()
            ->route('superadmin.distributions.show', $id)
            ->with('success', $message);
    }

/**
 * Mengirim notifikasi hasil pemeriksaan anggaran
 * kepada Admin yang mengajukan.
 */
private function notifyBudgetApplicant(
    object $distribution,
    string $status,
    ?int $approvedBudget = null,
    ?string $note = null
): void {
    try {
        // Cari pengajuan anggaran terakhir untuk penyaluran ini.
        $submission = DB::table('audit_logs')
            ->where('entity_type', 'distribution')
            ->where('entity_id', $distribution->id)
            ->where('action', 'distribution_budget_submitted')
            ->orderByDesc('created_at')
            ->first();

        if (!$submission) {
            return;
        }

        // Ambil Admin yang benar-benar mengajukan anggaran.
        $admin = \App\Models\User::find($submission->user_id);

        if (!$admin) {
            return;
        }

        $admin->notify(
            new DistributionBudgetDecision(
                (string) $distribution->id,
                $distribution->title,
                $status,
                (int) $distribution->requested_budget,
                $approvedBudget,
                $note
            )
        );
    } catch (\Throwable $e) {
        \Illuminate\Support\Facades\Log::error(
            'Gagal mengirim notifikasi hasil pemeriksaan anggaran: ' .
            $e->getMessage()
        );
    }
}

/**
 * Mengirim notifikasi hasil pemeriksaan laporan
 * kepada Admin yang mengajukan laporan.
 */
private function notifyReportApplicant(
    object $distribution,
    string $status,
    ?string $note = null
): void {
    try {
        $submission = DB::table('audit_logs')
            ->where('entity_type', 'distribution')
            ->where('entity_id', $distribution->id)
            ->where('action', 'distribution_report_submitted')
            ->orderByDesc('created_at')
            ->first();

        if (!$submission) {
            return;
        }

        $admin = \App\Models\User::find($submission->user_id);

        if (!$admin) {
            return;
        }

        $admin->notify(
            new DistributionReportDecision(
                (string) $distribution->id,
                $distribution->title,
                $status,
                $note
            )
        );
    } catch (\Throwable $e) {
        \Illuminate\Support\Facades\Log::error(
            'Gagal mengirim notifikasi hasil pemeriksaan laporan: ' .
            $e->getMessage()
        );
    }
}
public function edit(string $id)
{
    $distribution = DB::table('distributions')
        ->where('id', $id)
        ->first();

    abort_if(!$distribution, 404);

    abort_if(
        $distribution->status !== 'planned' ||
        $distribution->report_status !== 'draft',
        403,
        'Rencana tidak dapat diedit setelah pelaksanaan atau pelaporan dimulai.'
    );

    $campaigns = DB::table('campaigns')
        ->whereIn('status', ['active', 'published'])
        ->orderBy('title')
        ->get(['id', 'title']);

    return Inertia::render('Superadmin/Distributions/Edit', [
        'distribution' => $distribution,
        'campaigns' => $campaigns,
    ]);
}

public function update(Request $request, string $id)
{
    $validated = $request->validate([
        'campaign_id' => ['required', 'exists:campaigns,id'],
        'title' => ['required', 'string', 'max:255'],
        'distribution_date' => ['required', 'date'],
        'location' => ['required', 'string', 'max:255'],
        'planned_quantity' => ['required', 'integer', 'min:1'],
    ]);
    $distribution = DB::table('distributions')
    ->where('id', $id)
    ->first();

        abort_if(!$distribution, 404);

        $campaignValid = DB::table('campaigns')
            ->where('id', $validated['campaign_id'])
            ->whereIn('status', ['active', 'published'])
            ->where(function ($query) use ($distribution) {
                $query->whereNull('region_id')
                    ->orWhere('region_id', $distribution->region_id);
            })
            ->exists();

        abort_unless(
            $campaignValid,
            422,
            'Campaign tidak aktif atau tidak sesuai dengan wilayah penyaluran.'
        );

    DB::transaction(function () use ($validated, $id) {
        $distribution = DB::table('distributions')
            ->where('id', $id)
            ->lockForUpdate()
            ->first();

        abort_if(!$distribution, 404);

        abort_if(
            $distribution->status !== 'planned' ||
            $distribution->report_status !== 'draft',
            403,
            'Rencana tidak dapat diedit setelah pelaksanaan atau pelaporan dimulai.'
        );

        $before = [
            'campaign_id' => $distribution->campaign_id,
            'title' => $distribution->title,
            'distribution_date' => $distribution->distribution_date,
            'location' => $distribution->location,
            'planned_quantity' => $distribution->planned_quantity,
        ];

        DB::table('distributions')
            ->where('id', $id)
            ->update([
                'campaign_id' => $validated['campaign_id'],
                'title' => $validated['title'],
                'distribution_date' => $validated['distribution_date'],
                'location' => $validated['location'],
                'planned_quantity' => $validated['planned_quantity'],
                'updated_at' => now(),
            ]);

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => 'distribution_updated',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'before' => $before,
                'after' => $validated,
            ]),
            'ip_address' => request()->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    });

    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Rencana penyaluran berhasil diperbarui.');
}


public function saveRealization(Request $request, string $id)
{
    $validated = $request->validate([
        'actual_quantity' => ['required', 'integer', 'min:0'],
        'status' => ['required', 'in:ongoing,completed'],
    ]);

    DB::transaction(function () use ($validated, $id, $request) {
        $distribution = DB::table('distributions')
            ->where('id', $id)
            ->lockForUpdate()
            ->first();

        abort_if(!$distribution, 404);

        abort_if(
            (bool) $distribution->is_simulated,
            403,
            'Data simulasi tidak dapat dicatat sebagai realisasi keuangan.'
        );

        abort_if(
            $distribution->budget_status !== 'approved',
            403,
            'Realisasi belum dapat dilakukan karena anggaran belum disetujui.'
        );

        abort_if(
            !in_array($distribution->status, ['planned', 'ongoing']) ||
            !in_array($distribution->report_status, ['draft', 'revision']),
            403,
            'Realisasi tidak dapat diubah karena laporan sudah diajukan atau disetujui.'
        );

        // Hitung hanya pengeluaran nyata yang sudah disetujui dan dibayar.
        $paidTotal = (int) DB::table('expenses')
            ->where('distribution_id', $id)
            ->where('approval_status', 'approved')
            ->where('payment_status', 'paid')
            ->where('is_simulated', false)
            ->sum('amount');

        $approvedBudget = (int) $distribution->approved_budget;

        abort_if(
            $paidTotal > $approvedBudget,
            422,
            'Total pengeluaran yang dibayar melebihi anggaran yang disetujui.'
        );

        $before = [
            'actual_quantity' => $distribution->actual_quantity,
            'total_cost' => $distribution->total_cost,
            'status' => $distribution->status,
        ];

        DB::table('distributions')
            ->where('id', $id)
            ->update([
                'actual_quantity' => $validated['actual_quantity'],
                'total_cost' => $paidTotal,
                'status' => $validated['status'],
                'updated_at' => now(),
            ]);

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => 'distribution_realization_updated',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'before' => $before,
                'after' => [
                    'actual_quantity' => $validated['actual_quantity'],
                    'total_cost' => $paidTotal,
                    'status' => $validated['status'],
                ],
            ]),
            'ip_address' => $request->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    });

    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Realisasi penyaluran berhasil disimpan.');
}

public function uploadDocument(Request $request, string $id)
{
    $validated = $request->validate([
        'media' => [
            'required',
            'file',
            'mimes:jpg,jpeg,png,webp,mp4,mov,webm',
            'max:51200',
        ],
        'caption' => ['nullable', 'string', 'max:255'],
        'document_date' => ['nullable', 'date'],
    ]);

    $distribution = DB::table('distributions')
        ->where('id', $id)
        ->first();

    abort_if(!$distribution, 404);

    $file = $request->file('media');
    $mimeType = $file->getMimeType();

    $fileType = str_starts_with($mimeType, 'video/')
        ? 'video'
        : 'photo';

    // Foto maksimal 5 MB.
    if (
        $fileType === 'photo' &&
        $file->getSize() > 5 * 1024 * 1024
    ) {
        return back()
            ->withErrors([
                'media' => 'Ukuran foto maksimal 5 MB.',
            ])
            ->withInput();
    }

    $filePath = $file->store(
        'distribution-documents',
        'local'
    );

    try {
        DB::transaction(function () use (
            $validated,
            $id,
            $filePath,
            $fileType,
            $request
        ) {
            $documentId = DB::table('distribution_documents')
                ->insertGetId([
                    'distribution_id' => $id,
                    'file_path' => $filePath,
                    'file_type' => $fileType,
                    'caption' => $validated['caption'] ?? null,
                    'document_date' => $validated['document_date'] ?? null,
                    'uploaded_by' => auth()->id(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

            DB::table('audit_logs')->insert([
                'user_id' => auth()->id(),
                'action' => 'distribution_document_uploaded',
                'entity_type' => 'distribution',
                'entity_id' => $id,
                'metadata' => json_encode([
                    'document_id' => $documentId,
                    'file_path' => $filePath,
                    'file_type' => $fileType,
                    'caption' => $validated['caption'] ?? null,
                    'actor' => 'superadmin',
                ]),
                'ip_address' => $request->ip(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });
    } catch (\Throwable $e) {
        Storage::disk('local')->delete($filePath);
        throw $e;
    }

    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Dokumentasi kegiatan berhasil diunggah.');
}

public function deleteDocument(Request $request, string $id, int $documentId)
{
    $validated = $request->validate([
        'reason' => ['nullable', 'string', 'max:1000'],
    ]);

    $document = DB::table('distribution_documents')
        ->where('id', $documentId)
        ->where('distribution_id', $id)
        ->first();

    abort_if(!$document, 404);

    $distribution = DB::table('distributions')
        ->where('id', $id)
        ->first();

    abort_if(!$distribution, 404);

    // Dokumentasi publik wajib memiliki alasan penghapusan.
    if ((bool) $document->is_public) {
        validator($validated, [
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ])->validate();
    }

    DB::transaction(function () use (
        $document,
        $distribution,
        $id,
        $documentId,
        $validated,
        $request
    ) {
        DB::table('distribution_documents')
            ->where('id', $documentId)
            ->where('distribution_id', $id)
            ->delete();

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => 'distribution_document_deleted',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'document_id' => $documentId,
                'file_path' => $document->file_path,
                'caption' => $document->caption,
                'was_public' => (bool) $document->is_public,
                'distribution_title' => $distribution->title,
                'reason' => $validated['reason'] ?? null,
            ]),
            'ip_address' => $request->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    });

    Storage::disk('local')->delete($document->file_path);
    Storage::disk('public')->delete($document->file_path);

    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Dokumentasi berhasil dihapus.');
}



public function toggleDocumentVisibility(string $id, int $documentId)
{
    DB::transaction(function () use ($id, $documentId) {
        $document = DB::table('distribution_documents')
            ->where('id', $documentId)
            ->where('distribution_id', $id)
            ->first();

        abort_if(!$document, 404);

        $distribution = DB::table('distributions')
            ->where('id', $id)
            ->first();

        abort_if(!$distribution, 404);

        $makePublic = !(bool) $document->is_public;

        // Dokumentasi hanya boleh dipublikasikan
        // jika laporan sudah disetujui dan diterbitkan.
        if ($makePublic) {
            abort_if(
                $distribution->status !== 'completed' ||
                $distribution->report_status !== 'approved' ||
                !(bool) $distribution->is_published ||
                (bool) $distribution->is_simulated,
                403,
                'Dokumentasi hanya dapat dipublikasikan dari laporan nyata yang sudah disetujui dan diterbitkan.'
            );
        }

        DB::table('distribution_documents')
            ->where('id', $documentId)
            ->update([
                'is_public' => $makePublic,
                'updated_at' => now(),
            ]);

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => $makePublic
                ? 'distribution_document_published'
                : 'distribution_document_made_private',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'document_id' => $documentId,
                'is_public' => $makePublic,
                'actor' => 'superadmin',
            ]),
            'ip_address' => request()->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    });

    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Status publikasi dokumentasi berhasil diperbarui.');
}

public function approveReport(string $id)
{
    $distribution = DB::transaction(function () use ($id) {
        $distribution = DB::table('distributions')
            ->where('id', $id)
            ->lockForUpdate()
            ->first();

        abort_if(!$distribution, 404);

        // Data simulasi tidak boleh disetujui.
        abort_if(
            (bool) $distribution->is_simulated,
            403,
            'Data simulasi tidak dapat disetujui.'
        );

        // Penyaluran harus sudah selesai.
        abort_if(
            $distribution->status !== 'completed',
            403,
            'Penyaluran harus selesai sebelum laporan disetujui.'
        );

        // Anggaran harus sudah disetujui.
        abort_if(
            $distribution->budget_status !== 'approved',
            403,
            'Anggaran penyaluran belum disetujui.'
        );

        // Laporan harus menunggu pemeriksaan.
        abort_if(
            $distribution->report_status !== 'pending',
            403,
            'Laporan ini tidak sedang menunggu pemeriksaan.'
        );

        // Harus memiliki minimal satu dokumentasi.
        $hasDocuments = DB::table('distribution_documents')
            ->where('distribution_id', $id)
            ->exists();

        abort_if(
            !$hasDocuments,
            403,
            'Laporan harus memiliki minimal satu dokumentasi.'
        );

        DB::table('distributions')
            ->where('id', $id)
            ->update([
                'report_status' => 'approved',
                'report_reviewed_by' => auth()->id(),
                'report_reviewed_at' => now(),
                'report_revision_note' => null,
                'updated_at' => now(),
            ]);

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => 'distribution_report_approved',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'title' => $distribution->title,
                'previous_status' => 'pending',
                'new_status' => 'approved',
            ]),
            'ip_address' => request()->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return $distribution;
    });
    $this->notifyReportApplicant(
        $distribution,
        'approved'
    );
    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Laporan penyaluran berhasil disetujui.');
}



public function requestRevision(Request $request, string $id)
{
    $validated = $request->validate([
        'revision_note' => ['required', 'string', 'min:5', 'max:2000'],
    ]);

    $distribution = DB::transaction(function () use ($validated, $id) {
        $distribution = DB::table('distributions')
            ->where('id', $id)
            ->lockForUpdate()
            ->first();

        abort_if(!$distribution, 404);

        abort_if(
            (bool) $distribution->is_simulated,
            403,
            'Data simulasi tidak dapat diperiksa atau diminta revisi.'
        );

        abort_if(
            $distribution->report_status !== 'pending',
            403,
            'Laporan ini tidak sedang menunggu pemeriksaan.'
        );

        DB::table('distributions')
            ->where('id', $id)
            ->update([
                'report_status' => 'revision',
                'report_reviewed_by' => auth()->id(),
                'report_reviewed_at' => now(),
                'report_revision_note' => $validated['revision_note'],
                'updated_at' => now(),
            ]);

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => 'distribution_report_revision_requested',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'title' => $distribution->title,
                'previous_status' => 'pending',
                'new_status' => 'revision',
                'revision_note' => $validated['revision_note'],
            ]),
            'ip_address' => request()->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return $distribution;
    });
    $this->notifyReportApplicant(
        $distribution,
        'revision',
        $validated['revision_note']
    );
    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Laporan dikembalikan kepada Admin untuk diperbaiki.');
}


public function publish(string $id)
{
    DB::transaction(function () use ($id) {
        $distribution = DB::table('distributions')
            ->where('id', $id)
            ->lockForUpdate()
            ->first();

        abort_if(!$distribution, 404);
        abort_if(
            (bool) $distribution->is_simulated,
            403,
            'Data simulasi tidak boleh dipublikasikan ke halaman transparansi publik.'
        );

        abort_if(
            $distribution->status !== 'completed',
            403,
            'Penyaluran harus selesai sebelum dipublikasikan.'
        );

        abort_if(
            $distribution->report_status !== 'approved',
            403,
            'Laporan harus disetujui Superadmin sebelum dipublikasikan.'
        );

        $hasDocuments = DB::table('distribution_documents')
            ->where('distribution_id', $id)
            ->exists();

        abort_if(
            !$hasDocuments,
            403,
            'Tambahkan minimal satu dokumentasi sebelum mempublikasikan laporan.'
        );

        abort_if(
            (bool) $distribution->is_published,
            403,
            'Laporan ini sudah dipublikasikan.'
        );

        DB::table('distributions')
            ->where('id', $id)
            ->update([
                'is_published' => true,
                'published_at' => now(),
                'updated_at' => now(),
            ]);

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => 'distribution_published',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'title' => $distribution->title,
                'previous_status' => 'unpublished',
                'new_status' => 'published',
            ]),
            'ip_address' => request()->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    });

    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Laporan penyaluran berhasil dipublikasikan.');
}

public function unpublish(string $id)
{
    DB::transaction(function () use ($id) {
        $distribution = DB::table('distributions')
            ->where('id', $id)
            ->lockForUpdate()
            ->first();

        abort_if(!$distribution, 404);

        abort_if(
            !(bool) $distribution->is_published,
            403,
            'Laporan ini belum dipublikasikan.'
        );

        DB::table('distributions')
            ->where('id', $id)
            ->update([
                'is_published' => false,
                'published_at' => null,
                'updated_at' => now(),
            ]);

        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => 'distribution_unpublished',
            'entity_type' => 'distribution',
            'entity_id' => $id,
            'metadata' => json_encode([
                'title' => $distribution->title,
                'previous_status' => 'published',
                'new_status' => 'unpublished',
            ]),
            'ip_address' => request()->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    });

    return redirect()
        ->route('superadmin.distributions.show', $id)
        ->with('success', 'Laporan penyaluran berhasil disembunyikan dari publik.');
}

}
