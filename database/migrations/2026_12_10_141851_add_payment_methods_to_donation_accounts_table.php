<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('donation_accounts', function (Blueprint $table) {
            $table->string('payment_method', 30)
                ->default('bank_transfer')
                ->after('id');

            $table->string('provider_name', 100)
                ->nullable()
                ->after('payment_method');

            $table->string('qr_image')
                ->nullable()
                ->after('logo');

            $table->string('bank_name', 100)->nullable()->change();
            $table->string('account_number', 50)->nullable()->change();
            $table->string('account_holder', 150)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('donation_accounts', function (Blueprint $table) {
            $table->dropColumn([
                'payment_method',
                'provider_name',
                'qr_image',
            ]);

            $table->string('bank_name', 100)->nullable(false)->change();
            $table->string('account_number', 50)->nullable(false)->change();
            $table->string('account_holder', 150)->nullable(false)->change();
        });
    }
};
