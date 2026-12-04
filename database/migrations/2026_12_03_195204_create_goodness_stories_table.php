<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('goodness_stories', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('distribution_id')
                ->unique()
                ->constrained('distributions')
                ->cascadeOnDelete();

            $table->string('title');
            $table->longText('content');

            $table->enum('status', [
                'draft',
                'pending',
                'published',
                'rejected',
            ])->default('draft');

            $table->text('revision_note')->nullable();

            $table->foreignUuid('created_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignUuid('reviewed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('reviewed_at')->nullable();
            $table->timestamp('published_at')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('goodness_stories');
    }
};
