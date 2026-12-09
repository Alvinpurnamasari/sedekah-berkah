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
            ->with([
                'distribution',
                'documents',
            ])
            ->orderByDesc('published_at')
            ->get()
            ->map(function ($story) {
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
            });

        return Inertia::render('Public/Stories', [
            'stories' => $stories,
        ]);
    }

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

        return response()->file(
            $disk->path($document->file_path),
            [
                'Content-Type' => $disk->mimeType($document->file_path),
                'X-Content-Type-Options' => 'nosniff',
            ]
        );
    }
}
