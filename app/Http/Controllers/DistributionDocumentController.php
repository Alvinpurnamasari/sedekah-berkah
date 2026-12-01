<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DistributionDocumentController extends Controller
{
    /**
     * Dokumentasi untuk pengunjung publik.
     */
    public function showPublic(string $id)
    {
        $document = DB::table('distribution_documents')
            ->join(
                'distributions',
                'distribution_documents.distribution_id',
                '=',
                'distributions.id'
            )
            ->where('distribution_documents.id', $id)
            ->where('distribution_documents.is_public', true)
            ->where('distributions.status', 'completed')
            ->where('distributions.report_status', 'approved')
            ->where('distributions.is_published', true)
            ->where('distributions.is_simulated', false)
            ->select('distribution_documents.file_path')
            ->first();

        abort_if(!$document, 404);

        return $this->fileResponse($document->file_path);
    }

    /**
     * Dokumentasi untuk Admin pemilik penyaluran.
     */
    public function showAdmin(string $id)
    {
        $document = DB::table('distribution_documents')
            ->join(
                'distributions',
                'distribution_documents.distribution_id',
                '=',
                'distributions.id'
            )
            ->where('distribution_documents.id', $id)
            ->where('distributions.created_by', auth()->id())
            ->select('distribution_documents.file_path')
            ->first();

        abort_if(!$document, 404);

        return $this->fileResponse($document->file_path);
    }

    /**
     * Dokumentasi untuk Superadmin.
     */
    public function showSuperadmin(string $id)
    {
        $document = DB::table('distribution_documents')
            ->where('id', $id)
            ->first();

        abort_if(!$document, 404);

        return $this->fileResponse($document->file_path);
    }

    /**
     * Membaca file dari penyimpanan privat atau penyimpanan lama.
     */
    private function fileResponse(string $filePath)
    {
        // Dokumentasi baru disimpan di disk local.
        if (Storage::disk('local')->exists($filePath)) {
            return Storage::disk('local')->response($filePath);
        }

        // Dukungan sementara untuk dokumentasi lama.
        if (Storage::disk('public')->exists($filePath)) {
            return Storage::disk('public')->response($filePath);
        }

        abort(404);
    }
}
