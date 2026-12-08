<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\GoodnessStory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use App\Models\GoodnessStoryDocument;
use Illuminate\Support\Facades\Storage;

class GoodnessStoryController extends Controller
{
    public function index()
    {
        $stories = GoodnessStory::with([
            'distribution.region',
            'creator',
            'reviewer',
        ])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $summary = [
            'pending' => GoodnessStory::where('status', 'pending')->count(),
            'approved' => GoodnessStory::where('status', 'approved')->count(),
            'published' => GoodnessStory::where('status', 'published')->count(),
            'rejected' => GoodnessStory::where('status', 'rejected')->count(),
        ];

        return Inertia::render('Superadmin/GoodnessStories/Index', [
            'stories' => $stories,
            'summary' => $summary,
        ]);
    }

    /**
     * Detail cerita kebaikan.
     */
    public function show(string $id)
    {
        $story = GoodnessStory::with([
            'distribution.region',
            'creator',
            'reviewer',
            'documents',
        ])->findOrFail($id);

        return Inertia::render('Superadmin/GoodnessStories/Show', [
            'story' => $story,
        ]);
    }

    /**
     * Menyetujui cerita tanpa langsung mempublikasikannya.
     */
    public function approve(Request $request, string $id)
    {
        DB::transaction(function () use ($request, $id) {
            $story = GoodnessStory::whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_if(
                $story->status !== 'pending',
                403,
                'Hanya cerita yang menunggu review dapat disetujui.'
            );

            $story->update([
                'status' => 'approved',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'revision_note' => null,
            ]);

            $this->writeStoryAudit(
                $request,
                'goodness_story_approved',
                $story,
                [
                    'title' => $story->title,
                    'status' => 'approved',
                ]
            );
        });

        return redirect()
            ->route('superadmin.stories.index')
            ->with('success', 'Cerita berhasil disetujui dan siap dipublikasikan.');
    }

    /**
     * Menolak cerita dengan catatan revisi.
     */
    public function reject(Request $request, string $id)
    {
        $data = $request->validate([
            'revision_note' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        DB::transaction(function () use ($request, $id, $data) {
            $story = GoodnessStory::whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_if(
                $story->status !== 'pending',
                403,
                'Hanya cerita yang menunggu review dapat ditolak.'
            );

            $story->update([
                'status' => 'rejected',
                'revision_note' => $data['revision_note'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ]);

            $this->writeStoryAudit(
                $request,
                'goodness_story_rejected',
                $story,
                [
                    'title' => $story->title,
                    'status' => 'rejected',
                    'revision_note' => $data['revision_note'],
                ]
            );
        });

        return redirect()
            ->route('superadmin.stories.index')
            ->with('success', 'Cerita ditolak. Catatan revisi berhasil disimpan.');
    }

    /**
     * Mempublikasikan cerita yang sudah disetujui.
     */
    public function publish(Request $request, string $id)
    {
        DB::transaction(function () use ($request, $id) {
            $story = GoodnessStory::whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_if(
                $story->status !== 'approved',
                403,
                'Hanya cerita yang sudah disetujui dapat dipublikasikan.'
            );

            $story->update([
                'status' => 'published',
                'published_at' => now(),
            ]);

            $this->writeStoryAudit(
                $request,
                'goodness_story_published',
                $story,
                [
                    'title' => $story->title,
                    'status' => 'published',
                ]
            );
        });

        return redirect()
            ->route('superadmin.stories.index')
            ->with('success', 'Cerita berhasil dipublikasikan.');
    }

    /**
     * Mencatat aktivitas cerita ke Audit Log.
     */
    private function writeStoryAudit(
        Request $request,
        string $action,
        GoodnessStory $story,
        array $metadata
    ): void {
        DB::table('audit_logs')->insert([
            'user_id' => $request->user()->id,
            'action' => $action,
            'entity_type' => 'goodness_story',
            'entity_id' => $story->id,
            'metadata' => json_encode($metadata),
            'ip_address' => $request->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    /**
 * Menampilkan dokumentasi cerita untuk Superadmin.
 */
public function showDocument(string $documentId)
{
    $document = GoodnessStoryDocument::findOrFail($documentId);

    $disk = Storage::disk('local');

    abort_unless(
        $disk->exists($document->file_path),
        404,
        'Dokumentasi tidak ditemukan.'
    );

    $path = $disk->path($document->file_path);

    while (ob_get_level() > 0) {
        ob_end_clean();
    }

    return response()->file($path, [
        'Content-Type' => $disk->mimeType($document->file_path),
        'Cache-Control' => 'private, no-store',
        'X-Content-Type-Options' => 'nosniff',
    ]);
}

}
