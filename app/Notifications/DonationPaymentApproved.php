<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DonationPaymentApproved extends Notification
{
    use Queueable;

    protected string $donationId;
    protected string $donationCode;

    public function __construct(string $donationId, string $donationCode)
    {
        $this->donationId = $donationId;
        $this->donationCode = $donationCode;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Pembayaran Berhasil',
            'message' => 'Pembayaran donasi ' .
                $this->donationCode .
                ' berhasil diverifikasi. Terima kasih atas sedekah Anda.',
            'donation_id' => $this->donationId,
            'donation_code' => $this->donationCode,
            'payment_status' => 'paid',
            'proof_status' => 'approved',
            'url' => route(
                'pensedekah.donations.show',
                $this->donationCode
            ),
        ];
    }
}

