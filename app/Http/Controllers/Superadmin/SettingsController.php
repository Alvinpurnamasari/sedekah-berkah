<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function index()
    {
        $settings = DB::table('settings')
            ->get()
            ->keyBy('setting_key')
            ->map(fn ($item) => $item->setting_value);

        return Inertia::render('Superadmin/Settings/Index', [
            'settings' => $settings,
            'flash' => [
                'success' => session('success'),
            ],
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            // Identitas lembaga
            'organization_name' => ['required', 'string', 'max:150'],
            'organization_description' => ['nullable', 'string', 'max:2000'],
            'organization_address' => ['nullable', 'string', 'max:1000'],
            'organization_email' => ['nullable', 'email', 'max:150'],
            'organization_phone' => ['nullable', 'string', 'max:30'],
            'organization_website' => ['nullable', 'url', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],

            // Tampilan Hero
            'hero_title' => ['nullable', 'string', 'max:200'],
            'hero_description' => ['nullable', 'string', 'max:2000'],
            'hero_button_text' => ['nullable', 'string', 'max:100'],
            'hero_badge_text' => ['nullable', 'string', 'max:100'],
            'hero_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],

            // SEO dan identitas browser
            'site_title' => ['nullable', 'string', 'max:150'],
            'meta_description' => ['nullable', 'string', 'max:300'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'favicon' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,ico', 'max:1024'],

            // Media Sosial dan Kontak
            'whatsapp_number' => ['nullable', 'string', 'max:30'],
            'instagram_url' => ['nullable', 'url', 'max:255'],
            'facebook_url' => ['nullable', 'url', 'max:255'],
            'youtube_url' => ['nullable', 'url', 'max:255'],
            'tiktok_url' => ['nullable', 'url', 'max:255'],
            
        ]);

        $oldLogo = DB::table('settings')
            ->where('setting_key', 'organization_logo')
            ->value('setting_value');

        $oldHeroImage = DB::table('settings')
            ->where('setting_key', 'hero_image')
            ->value('setting_value');

        $oldFavicon = DB::table('settings')
            ->where('setting_key', 'favicon')
            ->value('setting_value');

        // Simpan file baru
        $newLogo = $request->hasFile('logo')
            ? $request->file('logo')->store('settings', 'public')
            : null;

        $newHeroImage = $request->hasFile('hero_image')
            ? $request->file('hero_image')->store('settings', 'public')
            : null;

        $newFavicon = $request->hasFile('favicon')
            ? $request->file('favicon')->store('settings', 'public')
            : null;

        $organizationSettings = [
            'organization_name' => $validated['organization_name'],
            'organization_description' => $validated['organization_description'] ?? '',
            'organization_address' => $validated['organization_address'] ?? '',
            'organization_email' => $validated['organization_email'] ?? '',
            'organization_phone' => $validated['organization_phone'] ?? '',
            'organization_website' => $validated['organization_website'] ?? '',
        ];

        $heroSettings = [
            'hero_title' => $validated['hero_title'] ?? '',
            'hero_description' => $validated['hero_description'] ?? '',
            'hero_button_text' => $validated['hero_button_text'] ?? '',
            'hero_badge_text' => $validated['hero_badge_text'] ?? '',
        ];

        $seoSettings = [
            'site_title' => $validated['site_title'] ?? '',
            'meta_description' => $validated['meta_description'] ?? '',
            'meta_keywords' => $validated['meta_keywords'] ?? '',
        ];

        $socialSettings = [
            'whatsapp_number' => $validated['whatsapp_number'] ?? '',
            'instagram_url' => $validated['instagram_url'] ?? '',
            'facebook_url' => $validated['facebook_url'] ?? '',
            'youtube_url' => $validated['youtube_url'] ?? '',
            'tiktok_url' => $validated['tiktok_url'] ?? '',
        ];

        if ($newLogo) {
            $organizationSettings['organization_logo'] = $newLogo;
        }

        if ($newHeroImage) {
            $heroSettings['hero_image'] = $newHeroImage;
        }

        if ($newFavicon) {
            $seoSettings['favicon'] = $newFavicon;
        }

        DB::transaction(function () use (
            $organizationSettings,
            $heroSettings,
            $seoSettings,
            $socialSettings,
            $request
        ) {
            foreach ($organizationSettings as $key => $value) {
                $this->saveSetting('general', $key, $value);
            }

            foreach ($heroSettings as $key => $value) {
                $this->saveSetting('homepage', $key, $value);
            }

            foreach ($seoSettings as $key => $value) {
                $this->saveSetting('seo', $key, $value);
            }

            foreach ($socialSettings as $key => $value) {
                $this->saveSetting('social', $key, $value);
            }

            DB::table('audit_logs')->insert([
                'user_id' => auth()->id(),
                'action' => 'system_settings_updated',
                'entity_type' => 'settings',
                'entity_id' => null,
                'metadata' => json_encode([
                    'updated_keys' => array_merge(
                            array_keys($organizationSettings),
                            array_keys($heroSettings),
                            array_keys($seoSettings),
                            array_keys($socialSettings)
                        ),
                    'logo_updated' => $request->hasFile('logo'),
                    'hero_image_updated' => $request->hasFile('hero_image'),
                    'favicon_updated' => $request->hasFile('favicon'),
                ]),
                'ip_address' => $request->ip(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        // Hapus file lama setelah database berhasil diperbarui
        if ($newLogo && $oldLogo) {
            Storage::disk('public')->delete($oldLogo);
        }

        if ($newHeroImage && $oldHeroImage) {
            Storage::disk('public')->delete($oldHeroImage);
        }

        if ($newFavicon && $oldFavicon) {
            Storage::disk('public')->delete($oldFavicon);
        }

        return redirect()
            ->route('superadmin.settings.index')
            ->with('success', 'Pengaturan sistem berhasil diperbarui.');
    }

    private function saveSetting(
        string $group,
        string $key,
        ?string $value
    ): void {
        $exists = DB::table('settings')
            ->where('setting_key', $key)
            ->exists();

        if ($exists) {
            DB::table('settings')
                ->where('setting_key', $key)
                ->update([
                    'setting_group' => $group,
                    'setting_value' => $value,
                    'updated_at' => now(),
                ]);
        } else {
            DB::table('settings')->insert([
                'setting_group' => $group,
                'setting_key' => $key,
                'setting_value' => $value,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
