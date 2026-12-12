<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DistributionReportSubmitted extends Notification
{
    use Queueable;

    protected string $distributionId;
    protected string $distributionTitle;
    protected string $adminName;
    protected int $actualQuantity;
    protected int $totalCost;

    public function __construct(
        string $distributionId,
        string $distributionTitle,
        string $adminName,
        int $actualQuantity,
        int $totalCost
    ) {
        $this->distributionId = $distributionId;
        $this->distributionTitle = $distributionTitle;
        $this->adminName = $adminName;
        $this->actualQuantity = $actualQuantity;
        $this->totalCost = $totalCost;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Laporan Penyaluran Baru',

            'message' => 'Admin ' . $this->adminName .
                ' telah mengajukan laporan penyaluran "' .
                $this->distributionTitle .
                '" dengan realisasi ' .
                number_format($this->actualQuantity, 0, ',', '.') .
                ' paket dan total biaya Rp ' .
                number_format($this->totalCost, 0, ',', '.') . '.',

            'distribution_id' => $this->distributionId,
            'distribution_title' => $this->distributionTitle,
            'admin_name' => $this->adminName,
            'actual_quantity' => $this->actualQuantity,
            'total_cost' => $this->totalCost,

            'url' => route(
                'superadmin.distributions.show',
                $this->distributionId
            ),
        ];
    }
}
