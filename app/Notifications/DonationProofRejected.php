<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DonationProofRejected extends Notification
{
    use Queueable;

    protected string $donationId;
    protected string $donationCode;
    protected string $reason;

    public function __construct(
        string $donationId,
        string $donationCode,
        string $reason
    ) {
        $this->donationId = $donationId;
        $this->donationCode = $donationCode;
        $this->reason = $reason;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Bukti Pembayaran Ditolak',
            'message' => 'Bukti pembayaran donasi ' .
                $this->donationCode .
                ' ditolak. Alasan: ' . $this->reason,
            'donation_id' => $this->donationId,
            'donation_code' => $this->donationCode,
            'payment_status' => 'pending',
            'proof_status' => 'rejected',
            'verification_note' => $this->reason,
            'url' => route(
                'pensedekah.donations.show',
                $this->donationCode
            ),
        ];
    }
}
