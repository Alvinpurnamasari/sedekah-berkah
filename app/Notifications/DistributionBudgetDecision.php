<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DistributionBudgetDecision extends Notification
{
    use Queueable;

    protected string $distributionId;
    protected string $distributionTitle;
    protected string $status;
    protected int $requestedBudget;
    protected ?int $approvedBudget;
    protected ?string $note;

    public function __construct(
        string $distributionId,
        string $distributionTitle,
        string $status,
        int $requestedBudget,
        ?int $approvedBudget = null,
        ?string $note = null
    ) {
        $this->distributionId = $distributionId;
        $this->distributionTitle = $distributionTitle;
        $this->status = $status;
        $this->requestedBudget = $requestedBudget;
        $this->approvedBudget = $approvedBudget;
        $this->note = $note;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        if ($this->status === 'approved') {
            $title = 'Anggaran Penyaluran Disetujui';

            $message = 'Anggaran penyaluran "' .
                $this->distributionTitle .
                '" telah disetujui sebesar Rp ' .
                number_format($this->approvedBudget ?? 0, 0, ',', '.') . '.';

        } elseif ($this->status === 'rejected') {
            $title = 'Pengajuan Anggaran Ditolak';

            $message = 'Pengajuan anggaran penyaluran "' .
                $this->distributionTitle .
                '" ditolak oleh Superadmin. Alasan: ' .
                $this->note;

        } else {
            $title = 'Revisi Anggaran Diperlukan';

            $message = 'Pengajuan anggaran penyaluran "' .
                $this->distributionTitle .
                '" perlu direvisi. Catatan: ' .
                $this->note;
        }

        return [
            'title' => $title,
            'message' => $message,
            'distribution_id' => $this->distributionId,
            'distribution_title' => $this->distributionTitle,
            'status' => $this->status,
            'requested_budget' => $this->requestedBudget,
            'approved_budget' => $this->approvedBudget,
            'note' => $this->note,
            'url' => route(
                'admin.distributions.show',
                $this->distributionId
            ),
        ];
    }
}
