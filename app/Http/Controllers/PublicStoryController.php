<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PublicStoryController extends Controller
{
    public function index()
    {
        $stories = DB::table('distributions')
            ->where('status', 'completed')
            ->where('report_status', 'approved')
            ->where('is_published', true)
            ->where('is_simulated', false)
            ->whereExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('distribution_documents')
                    ->whereColumn(
                        'distribution_documents.distribution_id',
                        'distributions.id'
                    )
                    ->where('distribution_documents.is_public', true)
                    ->whereIn('distribution_documents.file_type', ['photo', 'video']);
            })
            ->select(
                'id',
                'title',
                'distribution_date',
                'location',
                'actual_quantity',
                'total_cost'
            )
            ->orderByDesc('distribution_date')
            ->get()
            ->map(function ($distribution) {
                $distribution->documents = DB::table('distribution_documents')
                    ->where('distribution_id', $distribution->id)
                    ->where('is_public', true)
                    ->whereIn('file_type', ['photo', 'video'])
                    ->select(
                        'id',
                        'file_type',
                        'caption',
                        'document_date'
                    )
                    ->orderByDesc('created_at')
                    ->get();

                return $distribution;
            });

        return Inertia::render('Public/Stories', [
            'stories' => $stories,
        ]);
    }
}