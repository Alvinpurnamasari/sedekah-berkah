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
        ->whereIn('setting_group', ['general', 'homepage', 'seo', 'social', 'about'])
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

                // Halaman Tentang Kami
                'about_badge',
                'about_title',
                'about_description',
                'about_paragraph_2',
                'about_paragraph_3',
                'about_privacy',
                'about_image',
                'about_image_title',
                'about_image_description',
                'about_button_text',
                'about_button_url',
                'about_location',

                // Kartu nilai Tentang Kami
                'about_value_1_title',
                'about_value_1_description',
                'about_value_2_title',
                'about_value_2_description',
                'about_value_3_title',
                'about_value_3_description',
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

                // Halaman Tentang Kami
                'about_badge' => 'TENTANG KAMI',
                'about_title' => "Satu Kebaikan,\nBanyak Kebahagiaan.",
                'about_description' => 'Sedekah Berkah adalah platform sedekah digital yang berfokus pada penyaluran bantuan secara terarah dan transparan di Yogyakarta.',
                'about_paragraph_2' => 'Melalui program Jumat Berkah, Subuh Berkah, dan Sedekah Jalanan, kami menghadirkan kesempatan untuk berbagi kepada masyarakat yang membutuhkan.',
                'about_paragraph_3' => 'Pensedekah dapat memilih program dan target penerima manfaat. Setiap kegiatan penyaluran dilengkapi laporan agar penggunaan dana dapat diketahui secara transparan.',
                'about_privacy' => 'Kami berkomitmen menjaga martabat penerima manfaat dengan tidak mempublikasikan identitas atau wajah tanpa izin.',
                'about_image' => '',
                'about_image_title' => 'Berbagi Kebaikan',
                'about_image_description' => 'Menebarkan manfaat untuk sesama',
                'about_button_text' => 'Mulai Bersedekah',
                'about_button_url' => '/program',
                'about_location' => 'Yogyakarta, Indonesia',

                // Kartu nilai Tentang Kami
                'about_value_1_title' => 'Mudah Bersedekah',
                'about_value_1_description' => 'Memudahkan masyarakat memilih program dan target penerima bantuan.',
                'about_value_2_title' => 'Penyaluran Terarah',
                'about_value_2_description' => 'Dana disalurkan melalui program Jumat Berkah, Subuh Berkah, dan Sedekah Jalanan.',
                'about_value_3_title' => 'Transparansi',
                'about_value_3_description' => 'Informasi dan dokumentasi penyaluran dipublikasikan melalui laporan kegiatan.',
            ], $organization),
        ]);
    }
}
