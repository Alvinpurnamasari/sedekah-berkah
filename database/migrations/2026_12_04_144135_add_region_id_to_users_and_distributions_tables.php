<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->uuid('region_id')->nullable()->after('role_id');

            $table->foreign('region_id')
                ->references('id')
                ->on('regions')
                ->nullOnDelete();
        });

        Schema::table('distributions', function (Blueprint $table) {
            $table->uuid('region_id')->nullable()->after('campaign_id');

            $table->foreign('region_id')
                ->references('id')
                ->on('regions')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('distributions', function (Blueprint $table) {
            $table->dropForeign(['region_id']);
            $table->dropColumn('region_id');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['region_id']);
            $table->dropColumn('region_id');
        });
    }
};
