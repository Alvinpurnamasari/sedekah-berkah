<?php

namespace App\Notifications;

use App\Models\Donation;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DonationProofSubmitted extends Notification
{
    use Queueable;

    protected Donation $donation;
    protected string $paymentMethod;

    public function __construct(Donation $donation, string $paymentMethod)
    {
        $this->donation = $donation;
        $this->paymentMethod = $paymentMethod;
    }

    /**
     * Saluran pengiriman notifikasi.
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Data yang disimpan ke tabel notifications.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Bukti Pembayaran Baru',
            'message' => 'Donatur ' .
                ($this->donation->is_anonymous
                    ? 'Anonim'
                    : $this->donation->donor_name) .
                ' telah mengirim bukti pembayaran sebesar Rp ' .
                number_format(
                    $this->donation->donation_amount +
                    $this->donation->operational_support,
                    0,
                    ',',
                    '.'
                ) . '.',

            'donation_id' => $this->donation->id,
            'donation_code' => $this->donation->donation_code,
            'donor_name' => $this->donation->donor_name,
            'payment_method' => $this->paymentMethod,

            'amount' =>
                $this->donation->donation_amount +
                $this->donation->operational_support,

            'url' => '/superadmin/transaksi',
        ];
    }
}