<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GoodnessStoryDocument extends Model
{
    protected $fillable = [
        'story_id',
        'file_path',
        'file_type',
        'caption',
    ];

    public function story(): BelongsTo
    {
        return $this->belongsTo(GoodnessStory::class, 'story_id');
    }
    
}
