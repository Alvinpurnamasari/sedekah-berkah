<?php

namespace App\Notifications;

use App\Models\Donation;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DonationProofReceived extends Notification
{
    use Queueable;

    protected Donation $donation;

    public function __construct(Donation $donation)
    {
        $this->donation = $donation;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Bukti Pembayaran Diterima',

            'message' => 'Bukti pembayaran donasi ' .
                $this->donation->donation_code .
                ' berhasil dikirim dan sedang menunggu verifikasi.',

            'donation_id' => $this->donation->id,
            'donation_code' => $this->donation->donation_code,
            'payment_status' => $this->donation->payment_status,
            'proof_status' => $this->donation->proof_status,

            'url' => route(
                'pensedekah.donations.show',
                $this->donation->donation_code
            ),
        ];
    }
}