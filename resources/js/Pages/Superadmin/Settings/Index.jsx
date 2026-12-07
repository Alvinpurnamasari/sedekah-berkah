
import React, { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import {
    Building2,
    Save,
    Upload,
    Mail,
    Phone,
    MapPin,
    Globe,
    Image,
    Layout
} from 'lucide-react';
import '../../../../css/superadmin-settings.css';

export default function SettingsIndex({ settings = {}, flash = {} }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',

        // Identitas lembaga
        organization_name: settings.organization_name || 'Sedekah Berkah',
        organization_description: settings.organization_description || '',
        organization_address: settings.organization_address || '',
        organization_email: settings.organization_email || '',
        organization_phone: settings.organization_phone || '',
        organization_website: settings.organization_website || '',
        logo: null,

        // Tampilan Hero
        hero_title: settings.hero_title || 'Mari Tebarkan Kebaikan Hari Ini.',
        hero_description: settings.hero_description || 'Pilih siapa yang ingin kamu bantu. Kami bantu salurkan dan laporkan setiap kegiatan sedekah.',
        hero_button_text: settings.hero_button_text || 'Jelajahi Program',
        hero_badge_text: settings.hero_badge_text || 'Transparan · Yogyakarta',
        hero_image: null,
    });

    const [logoPreview, setLogoPreview] = useState(
        settings.organization_logo
            ? `/storage/${settings.organization_logo}`
            : null
    );

    const [heroPreview, setHeroPreview] = useState(
        settings.hero_image
            ? `/storage/${settings.hero_image}`
            : null
    );

    useEffect(() => {
        return () => {
            if (logoPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(logoPreview);
            }

            if (heroPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(heroPreview);
            }
        };
    }, [logoPreview, heroPreview]);

    function handleLogoChange(event) {
        const file = event.target.files[0];

        if (!file) return;

        setData('logo', file);
        setLogoPreview(URL.createObjectURL(file));
    }

    function handleHeroChange(event) {
        const file = event.target.files[0];

        if (!file) return;

        setData('hero_image', file);
        setHeroPreview(URL.createObjectURL(file));
    }

    function submit(event) {
        event.preventDefault();

        post('/superadmin/pengaturan', {
            forceFormData: true,
            preserveScroll: true,
        });
    }

    return (
        <SuperadminLayout activeMenu="settings">
            <Head title="Pengaturan Sistem" />

            <div className="ss-page">
                <div className="ss-heading">
                    <div>
                        <span className="ss-eyebrow">KONFIGURASI APLIKASI</span>
                        <h1>Pengaturan Sistem</h1>
                        <p>Kelola identitas lembaga dan tampilan website Sedekah Berkah.</p>
                    </div>
                </div>

                {flash?.success && (
                    <div className="ss-success" role="status">
                        <span>✓</span>
                        {flash.success}
                    </div>
                )}

                <form onSubmit={submit}>
                    {/* IDENTITAS LEMBAGA */}
                    <section className="ss-card">
                        <div className="ss-card-heading">
                            <Building2 size={21} />
                            <div>
                                <h2>Identitas Lembaga</h2>
                                <p>Informasi utama yang ditampilkan kepada masyarakat.</p>
                            </div>
                        </div>

                        <div className="ss-logo-section">
                            <div className="ss-logo-preview">
                                {logoPreview ? (
                                    <img src={logoPreview} alt="Logo lembaga" />
                                ) : (
                                    <Building2 size={36} />
                                )}
                            </div>

                            <div>
                                <strong>Logo Lembaga</strong>
                                <p>Format JPG, PNG, atau WEBP. Maksimal 2 MB.</p>

                                <label className="ss-upload-button">
                                    <Upload size={16} />
                                    Pilih Logo
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleLogoChange}
                                        hidden
                                    />
                                </label>

                                {errors.logo && (
                                    <small className="ss-error">{errors.logo}</small>
                                )}
                            </div>
                        </div>

                        <div className="ss-form-grid">
                            <div className="ss-field ss-full">
                                <label>Nama Lembaga *</label>
                                <input
                                    value={data.organization_name}
                                    onChange={e => setData('organization_name', e.target.value)}
                                    placeholder="Nama lembaga"
                                    required
                                />
                                {errors.organization_name && (
                                    <small className="ss-error">{errors.organization_name}</small>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* TAMPILAN WEBSITE PUBLIK */}
                    <section className="ss-card">
                        <div className="ss-card-heading">
                            <Layout size={21} />
                            <div>
                                <h2>Tampilan Website Publik</h2>
                                <p>Atur konten utama yang tampil pada bagian Hero halaman beranda.</p>
                            </div>
                        </div>

                        <div className="ss-form-grid">
                            <div className="ss-field ss-full">
                                <label>Badge Hero</label>
                                <input
                                    value={data.hero_badge_text}
                                    onChange={e => setData('hero_badge_text', e.target.value)}
                                    placeholder="Contoh: Transparan · Yogyakarta"
                                />
                                {errors.hero_badge_text && (
                                    <small className="ss-error">{errors.hero_badge_text}</small>
                                )}
                            </div>

                            <div className="ss-field ss-full">
                                <label>Judul Hero</label>
                                <input
                                    value={data.hero_title}
                                    onChange={e => setData('hero_title', e.target.value)}
                                    placeholder="Masukkan judul utama halaman"
                                />
                                {errors.hero_title && (
                                    <small className="ss-error">{errors.hero_title}</small>
                                )}
                            </div>

                            <div className="ss-field ss-full">
                                <label>Deskripsi Hero</label>
                                <textarea
                                    rows="4"
                                    value={data.hero_description}
                                    onChange={e => setData('hero_description', e.target.value)}
                                    placeholder="Masukkan deskripsi singkat halaman utama..."
                                />
                                {errors.hero_description && (
                                    <small className="ss-error">{errors.hero_description}</small>
                                )}
                            </div>

                            <div className="ss-field ss-full">
                                <label>Teks Tombol Hero</label>
                                <input
                                    value={data.hero_button_text}
                                    onChange={e => setData('hero_button_text', e.target.value)}
                                    placeholder="Contoh: Jelajahi Program"
                                />
                                {errors.hero_button_text && (
                                    <small className="ss-error">{errors.hero_button_text}</small>
                                )}
                            </div>
                        </div>

                        <div className="ss-logo-section">
                            <div className="ss-logo-preview" style={{ width: 180, height: 120 }}>
                                {heroPreview ? (
                                    <img
                                        src={heroPreview}
                                        alt="Gambar Hero"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <Image size={36} />
                                )}
                            </div>

                            <div>
                                <strong>Gambar Hero</strong>
                                <p>Gambar utama halaman beranda. Format JPG, PNG, atau WEBP. Maksimal 2 MB.</p>

                                <label className="ss-upload-button">
                                    <Upload size={16} />
                                    Pilih Gambar Hero
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleHeroChange}
                                        hidden
                                    />
                                </label>

                                {errors.hero_image && (
                                    <small className="ss-error">{errors.hero_image}</small>
                                )}
                            </div>
                        </div>
                    </section>

{/* INFORMASI FOOTER */}
<section className="ss-card">
    <div className="ss-card-heading">
        <Globe size={21} />
        <div>
            <h2>Informasi Footer</h2>
            <p>Atur informasi kontak dan profil lembaga yang ditampilkan pada bagian bawah website.</p>
        </div>
    </div>

    <div className="ss-form-grid">
        <div className="ss-field ss-full">
            <label>Deskripsi Footer</label>
            <textarea
                rows="4"
                value={data.organization_description}
                onChange={e => setData('organization_description', e.target.value)}
                placeholder="Tuliskan deskripsi singkat lembaga..."
            />
            {errors.organization_description && (
                <small className="ss-error">{errors.organization_description}</small>
            )}
        </div>

        <div className="ss-field ss-full">
            <label><MapPin size={15} /> Alamat</label>
            <textarea
                rows="3"
                value={data.organization_address}
                onChange={e => setData('organization_address', e.target.value)}
                placeholder="Alamat lengkap lembaga"
            />
            {errors.organization_address && (
                <small className="ss-error">{errors.organization_address}</small>
            )}
        </div>

        <div className="ss-field">
            <label><Mail size={15} /> Email</label>
            <input
                type="email"
                value={data.organization_email}
                onChange={e => setData('organization_email', e.target.value)}
                placeholder="email@contoh.com"
            />
            {errors.organization_email && (
                <small className="ss-error">{errors.organization_email}</small>
            )}
        </div>

        <div className="ss-field">
            <label><Phone size={15} /> Nomor WhatsApp</label>
            <input
                value={data.organization_phone}
                onChange={e => setData('organization_phone', e.target.value)}
                placeholder="08xxxxxxxxxx"
            />
            {errors.organization_phone && (
                <small className="ss-error">{errors.organization_phone}</small>
            )}
        </div>

        <div className="ss-field ss-full">
            <label><Globe size={15} /> Website</label>
            <input
                type="url"
                value={data.organization_website}
                onChange={e => setData('organization_website', e.target.value)}
                placeholder="https://contoh.com"
            />
            {errors.organization_website && (
                <small className="ss-error">{errors.organization_website}</small>
            )}
        </div>
    </div>
</section>

                    <div className="ss-actions">
                        <button type="submit" disabled={processing}>
                            <Save size={17} />
                            {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </button>
                    </div>
                </form>
            </div>
        </SuperadminLayout>
    );
}
