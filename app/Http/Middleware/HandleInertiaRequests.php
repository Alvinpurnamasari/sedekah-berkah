<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $organization = DB::table('settings')
        ->whereIn('setting_group', ['general', 'homepage', 'seo', 'social'])
            ->whereIn('setting_key', [
                // Identitas lembaga
                'organization_name',
                'organization_description',
                'organization_address',
                'organization_email',
                'organization_phone',
                'organization_website',
                'organization_logo',

                // Tampilan Hero
                'hero_title',
                'hero_description',
                'hero_button_text',
                'hero_badge_text',
                'hero_image',

                // SEO
                'site_title',
                'meta_description',
                'meta_keywords',
                'favicon',

                // Media Sosial dan Kontak
                'whatsapp_number',
                'instagram_url',
                'facebook_url',
                'youtube_url',
                'tiktok_url',
            ])
            ->pluck('setting_value', 'setting_key')
            ->toArray();

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => fn () => $request->user()
                    ? $request->user()->only('id', 'name', 'email')
                    : null,
            ],

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],

            'organization' => array_merge([
                // Identitas lembaga
                'organization_name' => 'Sedekah Berkah',
                'organization_description' => 'Sedekah Berkah adalah platform sedekah digital yang berfokus pada penyaluran bantuan secara terarah dan transparan di Yogyakarta.',
                'organization_address' => '',
                'organization_email' => '',
                'organization_phone' => '',
                'organization_website' => '',
                'organization_logo' => '',

                // Tampilan Hero
                'hero_title' => 'Mari Tebarkan Kebaikan Hari Ini.',
                'hero_description' => 'Pilih siapa yang ingin kamu bantu. Kami bantu salurkan dan laporkan setiap kegiatan sedekah.',
                'hero_button_text' => 'Jelajahi Program',
                'hero_badge_text' => 'Transparan · Yogyakarta',
                'hero_image' => '',

                // SEO
                'site_title' => 'Sedekah Berkah',
                'meta_description' => '',
                'meta_keywords' => '',
                'favicon' => '',
                
                // Media Sosial dan Kontak
                'whatsapp_number' => '',
                'instagram_url' => '',
                'facebook_url' => '',
                'youtube_url' => '',
                'tiktok_url' => '',
            ], $organization),
        ]);
    }
}
