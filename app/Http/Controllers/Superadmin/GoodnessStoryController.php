<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\GoodnessStory;
use Inertia\Inertia;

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
}