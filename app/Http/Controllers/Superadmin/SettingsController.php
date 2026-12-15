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

        $programSettings = DB::table('settings')
            ->where('setting_group', 'homepage')
            ->pluck('setting_value', 'setting_key');

        $programCategories = DB::table('campaign_categories')
            ->whereExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('campaigns')
                    ->whereColumn(
                        'campaigns.category_id',
                        'campaign_categories.id'
                    )
                    ->whereIn('campaigns.status', ['published', 'active']);
            })
            ->select('id', 'name')
            ->get()
            ->map(function ($category) use ($programSettings) {
                $prefix = "program_{$category->id}_";

                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'display_title' => $programSettings->get(
                        $prefix . 'title',
                        $category->name
                    ),
                    'display_description' => $programSettings->get(
                        $prefix . 'description',
                        ''
                    ),
                    'image_path' => $programSettings->get(
                        $prefix . 'image',
                        null
                    ),
                    'sort_order' => (int) $programSettings->get(
                        $prefix . 'sort_order',
                        999
                    ),
                    'is_active' => $programSettings->get(
                        $prefix . 'is_active',
                        '1'
                    ) === '1',
                ];
            })
            ->sortBy('sort_order')
            ->values();

        return Inertia::render('Superadmin/Settings/Index', [
            'settings' => $settings,
            'programCategories' => $programCategories,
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

            // Halaman Tentang Kami
            'about_badge' => ['nullable', 'string', 'max:100'],
            'about_title' => ['nullable', 'string', 'max:200'],
            'about_description' => ['nullable', 'string', 'max:2000'],
            'about_paragraph_2' => ['nullable', 'string', 'max:2000'],
            'about_paragraph_3' => ['nullable', 'string', 'max:2000'],
            'about_privacy' => ['nullable', 'string', 'max:2000'],
            'about_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'about_image_title' => ['nullable', 'string', 'max:150'],
            'about_image_description' => ['nullable', 'string', 'max:255'],
            'about_button_text' => ['nullable', 'string', 'max:100'],
            'about_button_url' => ['nullable', 'string', 'max:255'],
            'about_location' => ['nullable', 'string', 'max:255'],

            // Kartu nilai Tentang Kami
            'about_value_1_title' => ['nullable', 'string', 'max:150'],
            'about_value_1_description' => ['nullable', 'string', 'max:1000'],
            'about_value_2_title' => ['nullable', 'string', 'max:150'],
            'about_value_2_description' => ['nullable', 'string', 'max:1000'],
            'about_value_3_title' => ['nullable', 'string', 'max:150'],
            'about_value_3_description' => ['nullable', 'string', 'max:1000'],

            // Program Utama
            'programs' => ['nullable', 'array'],
            'programs.*.id' => [
                'required',
                'distinct',
                'exists:campaign_categories,id',
            ],
            'programs.*.title' => ['required', 'string', 'max:150'],
            'programs.*.description' => ['nullable', 'string', 'max:1000'],
            'programs.*.sort_order' => ['required', 'integer', 'min:1'],
            'programs.*.is_active' => ['required', 'boolean'],
            'programs.*.image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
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

        $oldAboutImage = DB::table('settings')
            ->where('setting_key', 'about_image')
            ->value('setting_value');

        $newAboutImage = $request->hasFile('about_image')
            ? $request->file('about_image')->store('settings/about', 'public')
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

        $aboutSettings = [
            'about_badge' => $validated['about_badge'] ?? '',
            'about_title' => $validated['about_title'] ?? '',
            'about_description' => $validated['about_description'] ?? '',
            'about_paragraph_2' => $validated['about_paragraph_2'] ?? '',
            'about_paragraph_3' => $validated['about_paragraph_3'] ?? '',
            'about_privacy' => $validated['about_privacy'] ?? '',
            'about_image_title' => $validated['about_image_title'] ?? '',
            'about_image_description' => $validated['about_image_description'] ?? '',
            'about_button_text' => $validated['about_button_text'] ?? '',
            'about_button_url' => $validated['about_button_url'] ?? '',
            'about_location' => $validated['about_location'] ?? '',
        
            'about_value_1_title' => $validated['about_value_1_title'] ?? '',
            'about_value_1_description' => $validated['about_value_1_description'] ?? '',
            'about_value_2_title' => $validated['about_value_2_title'] ?? '',
            'about_value_2_description' => $validated['about_value_2_description'] ?? '',
            'about_value_3_title' => $validated['about_value_3_title'] ?? '',
            'about_value_3_description' => $validated['about_value_3_description'] ?? '',
        ];
        
        if ($newAboutImage) {
            $aboutSettings['about_image'] = $newAboutImage;
        }

        if ($newLogo) {
            $organizationSettings['organization_logo'] = $newLogo;
        }

        if ($newHeroImage) {
            $heroSettings['hero_image'] = $newHeroImage;
        }

        if ($newFavicon) {
            $seoSettings['favicon'] = $newFavicon;
        }

        // Siapkan pengaturan dan gambar Program Utama
        $programSettings = [];
        $oldProgramImages = [];
        $newProgramImages = [];

        foreach ($validated['programs'] ?? [] as $index => $program) {
            $prefix = "program_{$program['id']}_";

            $programSettings[$prefix . 'title'] = $program['title'];
            $programSettings[$prefix . 'description'] = $program['description'] ?? '';
            $programSettings[$prefix . 'sort_order'] = (string) $program['sort_order'];
            $programSettings[$prefix . 'is_active'] = $program['is_active'] ? '1' : '0';

            if ($request->hasFile("programs.{$index}.image")) {
                $oldImage = DB::table('settings')
                    ->where('setting_key', $prefix . 'image')
                    ->value('setting_value');

                $newImage = $request->file("programs.{$index}.image")
                    ->store('settings/programs', 'public');

                $programSettings[$prefix . 'image'] = $newImage;
                $newProgramImages[] = $newImage;

                if ($oldImage) {
                    $oldProgramImages[] = $oldImage;
                }
            }
        }

       DB::transaction(function () use (
            $organizationSettings,
            $heroSettings,
            $seoSettings,
            $socialSettings,
            $aboutSettings,
            $programSettings,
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

            foreach ($aboutSettings as $key => $value) {
                $this->saveSetting('about', $key, $value);
            }
            
            foreach ($programSettings as $key => $value) {
                $this->saveSetting('homepage', $key, $value);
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
                        array_keys($socialSettings),
                        array_keys($aboutSettings),
                        array_keys($programSettings)
                        
                    ),
                    'logo_updated' => $request->hasFile('logo'),
                    'hero_image_updated' => $request->hasFile('hero_image'),
                    'favicon_updated' => $request->hasFile('favicon'),
                    'about_image_updated' => $request->hasFile('about_image'),
                    'program_images_updated' => count(
                        array_filter(
                            array_keys($programSettings),
                            fn ($key) => str_ends_with($key, '_image')
                        )
                    ),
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
        if ($newAboutImage && $oldAboutImage) {
            Storage::disk('public')->delete($oldAboutImage);
        }
        foreach ($oldProgramImages as $oldImage) {
            Storage::disk('public')->delete($oldImage);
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
