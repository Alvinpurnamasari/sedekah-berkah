<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('distribution_documents', function (Blueprint $table) {
            $table->boolean('is_public')
                ->default(false)
                ->after('document_date');
        });
    }

    public function down(): void
    {
        Schema::table('distribution_documents', function (Blueprint $table) {
            $table->dropColumn('is_public');
        });
    }
};