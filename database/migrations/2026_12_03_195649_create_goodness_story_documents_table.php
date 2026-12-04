<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('goodness_story_documents', function (Blueprint $table) {
            $table->id();

            $table->uuid('story_id');

            $table->foreign('story_id')
                ->references('id')
                ->on('goodness_stories')
                ->cascadeOnDelete();

            $table->string('file_path');
            $table->enum('file_type', ['photo', 'video']);
            $table->string('caption')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('goodness_story_documents');
    }
};
