<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $table = 'settings';

    protected $fillable = [
        'setting_group',
        'setting_key',
        'setting_value',
    ];

    /**
     * Mengambil nilai pengaturan berdasarkan key.
     */
    public static function getValue(string $key, $default = null)
    {
        return static::where('setting_key', $key)
            ->value('setting_value') ?? $default;
    }

    /**
     * Menyimpan atau memperbarui pengaturan.
     */
    public static function setValue(
        string $key,
        $value,
        string $group = 'general'
    ): void {
        static::updateOrCreate(
            ['setting_key' => $key],
            [
                'setting_group' => $group,
                'setting_value' => $value,
            ]
        );
    }
}
