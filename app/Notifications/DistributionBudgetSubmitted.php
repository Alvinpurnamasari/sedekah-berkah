<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DistributionBudgetSubmitted extends Notification
{
    use Queueable;

    protected string $distributionId;
    protected string $distributionTitle;
    protected int $requestedBudget;
    protected string $adminName;

    public function __construct(
        string $distributionId,
        string $distributionTitle,
        int $requestedBudget,
        string $adminName
    ) {
        $this->distributionId = $distributionId;
        $this->distributionTitle = $distributionTitle;
        $this->requestedBudget = $requestedBudget;
        $this->adminName = $adminName;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Pengajuan Anggaran Baru',
            'message' => 'Admin ' . $this->adminName .
                ' mengajukan anggaran sebesar Rp ' .
                number_format($this->requestedBudget, 0, ',', '.') .
                ' untuk penyaluran "' .
                $this->distributionTitle . '".',

            'distribution_id' => $this->distributionId,
            'distribution_title' => $this->distributionTitle,
            'requested_budget' => $this->requestedBudget,
            'url' => route(
                'superadmin.distributions.show',
                $this->distributionId
            ),
        ];
    }
}
