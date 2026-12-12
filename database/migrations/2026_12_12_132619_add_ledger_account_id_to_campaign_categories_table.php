<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('campaign_categories', function (Blueprint $table) {
            $table->foreignUuid('ledger_account_id')
                ->nullable()
                ->after('slug')
                ->constrained('ledger_accounts')
                ->nullOnDelete();
        });

        // Hubungkan kategori lama dengan akun yang sudah tersedia.
        $mapping = [
            'jumat-berkah' => '3001',
            'subuh-berkah' => '3002',
            'sedekah-jalanan' => '3003',
        ];

        foreach ($mapping as $slug => $code) {
            $accountId = DB::table('ledger_accounts')
                ->where('code', $code)
                ->value('id');

            if ($accountId) {
                DB::table('campaign_categories')
                    ->where('slug', $slug)
                    ->update(['ledger_account_id' => $accountId]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('campaign_categories', function (Blueprint $table) {
            $table->dropConstrainedForeignId('ledger_account_id');
        });
    }
};