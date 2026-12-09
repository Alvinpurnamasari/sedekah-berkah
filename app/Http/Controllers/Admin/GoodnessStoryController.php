<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Distribution;
use App\Models\GoodnessStory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use App\Models\GoodnessStoryDocument;

class GoodnessStoryController extends Controller
{
    
public function index()
{
    $regionId = auth()->user()->region_id;

    abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

    $stories = GoodnessStory::with([
        'distribution:id,title,distribution_date,location'
    ])
        ->withCount('documents')
        ->whereHas('distribution', function ($query) use ($regionId) {
            $query->where('region_id', $regionId);
        })
        ->latest()
        ->paginate(10)
        ->withQueryString();

    return Inertia::render('Admin/Stories/Index', [
        'stories' => $stories,
    ]);
}

    public function create()
    {
        $distributions = $this->availableDistributions();

        return Inertia::render('Admin/Stories/Create', [
            'distributions' => $distributions,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'distribution_id' => ['required', 'uuid'],
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'action' => ['required', 'in:draft,submit'],
            'documents' => ['nullable', 'array', 'max:20'],
            'documents.*' => [
                'file',
                'mimes:jpg,jpeg,png,webp,mp4,mov,webm',
                'max:51200',
            ],
            'captions' => ['nullable', 'array'],
            'captions.*' => ['nullable', 'string', 'max:255'],
        ]);

        $distribution = $this->availableDistributions()
            ->firstWhere('id', $validated['distribution_id']);

        abort_if(!$distribution, 403, 'Penyaluran tidak tersedia.');

        if (GoodnessStory::where('distribution_id', $distribution->id)->exists()) {
            throw ValidationException::withMessages([
                'distribution_id' => 'Penyaluran ini sudah memiliki cerita kebaikan.',
            ]);
        }

        $uploadedPaths = [];

        try {
            DB::beginTransaction();

            $story = GoodnessStory::create([
                'distribution_id' => $distribution->id,
                'title' => $validated['title'],
                'content' => $validated['content'],
                'status' => $validated['action'] === 'submit'
                    ? 'pending'
                    : 'draft',
                'created_by' => auth()->id(),
            ]);

            foreach ($request->file('documents', []) as $index => $file) {
                $path = $file->store('goodness-story-documents', 'local');

                $uploadedPaths[] = $path;

                $story->documents()->create([
                    'file_path' => $path,
                    'file_type' => str_starts_with($file->getMimeType(), 'video/')
                        ? 'video'
                        : 'photo',
                    'caption' => $validated['captions'][$index] ?? null,
                ]);
            }

            DB::commit();

            return redirect()
                ->route('admin.stories.index')
                ->with('success', $validated['action'] === 'submit'
                    ? 'Cerita berhasil diajukan kepada Superadmin.'
                    : 'Cerita berhasil disimpan sebagai draft.');
        } catch (\Throwable $e) {
            DB::rollBack();

            foreach ($uploadedPaths as $path) {
                Storage::disk('local')->delete($path);
            }

            throw $e;
        }
    }

    public function edit(string $id)
    {
        $regionId = auth()->user()->region_id;
        abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

        $story = GoodnessStory::with('documents', 'distribution')
            ->whereIn('status', ['draft', 'rejected'])
            ->whereHas('distribution', function ($query) use ($regionId) {
                $query->where('region_id', $regionId);
            })
            ->findOrFail($id);

        return Inertia::render('Admin/Stories/Edit', [
            'story' => $story,
            'distributions' => $this->availableDistributions($story->distribution_id),
        ]);
    }

    public function update(Request $request, string $id)
    {
        $regionId = auth()->user()->region_id;
        abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

        $story = GoodnessStory::whereIn('status', ['draft', 'rejected'])
            ->whereHas('distribution', function ($query) use ($regionId) {
                $query->where('region_id', $regionId);
            })
            ->findOrFail($id);

        $validated = $request->validate([
            'distribution_id' => ['required', 'uuid'],
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'action' => ['required', 'in:draft,submit'],
            'documents' => ['nullable', 'array', 'max:20'],
            'documents.*' => [
                'file',
                'mimes:jpg,jpeg,png,webp,mp4,mov,webm',
                'max:51200',
            ],
            'captions' => ['nullable', 'array'],
            'captions.*' => ['nullable', 'string', 'max:255'],
            'delete_documents' => ['nullable', 'array'],
            'delete_documents.*' => ['integer'],
        ]);

        $distribution = $this->availableDistributions($story->distribution_id)
            ->firstWhere('id', $validated['distribution_id']);

        abort_if(!$distribution, 403, 'Penyaluran tidak tersedia.');

        $duplicate = GoodnessStory::where('distribution_id', $distribution->id)
            ->where('id', '!=', $story->id)
            ->exists();

        if ($duplicate) {
            throw ValidationException::withMessages([
                'distribution_id' => 'Penyaluran ini sudah memiliki cerita kebaikan.',
            ]);
        }

        $uploadedPaths = [];
        $deletedPaths = [];

        try {
            DB::beginTransaction();

            $story->update([
                'distribution_id' => $distribution->id,
                'title' => $validated['title'],
                'content' => $validated['content'],
                'status' => $validated['action'] === 'submit'
                    ? 'pending'
                    : 'draft',
                'revision_note' => null,
                'reviewed_by' => null,
                'reviewed_at' => null,
            ]);

            foreach ($validated['delete_documents'] ?? [] as $documentId) {
                $document = $story->documents()
                    ->where('id', $documentId)
                    ->first();

                if ($document) {
                    $deletedPaths[] = $document->file_path;
                    $document->delete();
                }
            }

            foreach ($request->file('documents', []) as $index => $file) {
                $path = $file->store('goodness-story-documents', 'local');

                $uploadedPaths[] = $path;

                $story->documents()->create([
                    'file_path' => $path,
                    'file_type' => str_starts_with($file->getMimeType(), 'video/')
                        ? 'video'
                        : 'photo',
                    'caption' => $validated['captions'][$index] ?? null,
                ]);
            }

            DB::commit();

            foreach ($deletedPaths as $path) {
                Storage::disk('local')->delete($path);
            }

            return redirect()
                ->route('admin.stories.index')
                ->with('success', 'Cerita berhasil diperbarui.');
        } catch (\Throwable $e) {
            DB::rollBack();

            foreach ($uploadedPaths as $path) {
                Storage::disk('local')->delete($path);
            }

            throw $e;
        }
    }

    public function destroy(string $id)
    {
        $regionId = auth()->user()->region_id;
        abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

        $story = GoodnessStory::with('documents')
            ->whereIn('status', ['draft', 'rejected'])
            ->whereHas('distribution', function ($query) use ($regionId) {
                $query->where('region_id', $regionId);
            })
            ->findOrFail($id);

        $paths = $story->documents->pluck('file_path')->all();

        $story->delete();

        foreach ($paths as $path) {
            Storage::disk('local')->delete($path);
        }

        return back()->with('success', 'Cerita berhasil dihapus.');
    }

    private function availableDistributions(?string $currentDistributionId = null)
    {
        $regionId = auth()->user()->region_id;
        abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');
    
        return Distribution::query()
            ->where('region_id', $regionId)
            ->where('status', 'completed')
            ->where('report_status', 'approved')
            ->where('is_simulated', false)
            ->where(function ($query) use ($currentDistributionId) {
                $query->whereDoesntHave('goodnessStory');
    
                if ($currentDistributionId) {
                    $query->orWhere('id', $currentDistributionId);
                }
            })
            ->orderByDesc('distribution_date')
            ->get([
                'id',
                'title',
                'distribution_date',
                'location',
                'actual_quantity',
            ]);
    }

    public function showDocument(string $documentId)
{
    $regionId = auth()->user()->region_id;

    abort_unless($regionId, 403, 'Akun Admin belum memiliki wilayah.');

    $document = GoodnessStoryDocument::with('story.distribution')
        ->whereHas('story.distribution', function ($query) use ($regionId) {
            $query->where('region_id', $regionId);
        })
        ->findOrFail($documentId);

    $disk = Storage::disk('local');

    abort_unless(
        $disk->exists($document->file_path),
        404,
        'Dokumentasi tidak ditemukan.'
    );

    return response()->file($disk->path($document->file_path), [
        'Content-Type' => $disk->mimeType($document->file_path),
        'Cache-Control' => 'private, no-store',
        'X-Content-Type-Options' => 'nosniff',
    ]);
}
}
