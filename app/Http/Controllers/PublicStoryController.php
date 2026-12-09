<?php

namespace App\Http\Controllers;

use App\Models\GoodnessStory;
use App\Models\GoodnessStoryDocument;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PublicStoryController extends Controller
{
    public function index()
    {
        $stories = GoodnessStory::query()
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->with(['distribution', 'documents'])
            ->orderByDesc('published_at')
            ->get()
            ->map(function ($story) {
                return $this->formatStory($story);
            });

        return Inertia::render('Public/Stories', [
            'stories' => $stories,
        ]);
    }

    /**
     * Menampilkan detail cerita yang sudah dipublikasikan.
     */
    public function show(string $id)
    {
        $story = GoodnessStory::query()
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->with(['distribution', 'documents'])
            ->findOrFail($id);

        return Inertia::render('Public/StoryDetail', [
            'story' => $this->formatStory($story),
        ]);
    }

    /**
     * Format data cerita untuk halaman publik.
     */
    private function formatStory($story)
    {
        return [
            'id' => $story->id,
            'title' => $story->title,
            'content' => $story->content,
            'published_at' => $story->published_at,

            'distribution' => $story->distribution ? [
                'distribution_date' => $story->distribution->distribution_date,
                'location' => $story->distribution->location,
                'actual_quantity' => $story->distribution->actual_quantity,
                'total_cost' => $story->distribution->total_cost,
            ] : null,

            'documents' => $story->documents->map(function ($document) {
                return [
                    'id' => $document->id,
                    'file_type' => $document->file_type,
                    'caption' => $document->caption,
                    'url' => route(
                        'public.stories.documents.show',
                        $document->id
                    ),
                ];
            }),
        ];
    }

    /**
     * Menampilkan dokumentasi cerita yang sudah dipublikasikan.
     */
    public function showDocument(string $documentId)
    {
        $document = GoodnessStoryDocument::whereHas('story', function ($query) {
            $query->where('status', 'published')
                ->whereNotNull('published_at');
        })->findOrFail($documentId);

        $disk = Storage::disk('local');

        abort_unless(
            $disk->exists($document->file_path),
            404,
            'Dokumentasi tidak ditemukan.'
        );

        // Bersihkan output buffer agar tidak ada karakter tambahan.
        while (ob_get_level() > 0) {
            ob_end_clean();
        }

        $path = $disk->path($document->file_path);
        $mimeType = $disk->mimeType($document->file_path);

        return response()->file($path, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline; filename="' . basename($path) . '"',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }
}
