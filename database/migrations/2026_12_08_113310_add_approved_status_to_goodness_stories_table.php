<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE goodness_stories
            MODIFY status ENUM(
                'draft',
                'pending',
                'approved',
                'published',
                'rejected'
            ) NOT NULL DEFAULT 'draft'
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE goodness_stories
            MODIFY status ENUM(
                'draft',
                'pending',
                'published',
                'rejected'
            ) NOT NULL DEFAULT 'draft'
        ");
    }
};
