<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\JournalEntry;
use App\Models\Region;

class Expense extends Model
{
    use HasUuids;

    protected $fillable = [
        'campaign_id',
        'distribution_id',
        'region_id',
        'expense_type',
        'expense_category',
        'description',
        'amount',
        'is_simulated',
        'receipt_file',
        'approval_status',
        'payment_status',
        'paid_at',
        'paid_by',
        'submitted_by',
        'approved_by',
        'rejection_reason',
        'payment_source',
        'journal_entry_id',
    ];
    protected function casts(): array
{
    return [
        'amount' => 'integer',
        'is_simulated' => 'boolean',
        'paid_at' => 'datetime',
    ];
}

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function distribution(): BelongsTo
    {
        return $this->belongsTo(Distribution::class);
    }

    public function submitter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function payer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'paid_by');
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class, 'journal_entry_id');
    }
    public function region(): BelongsTo
{
    return $this->belongsTo(Region::class);
}
}
