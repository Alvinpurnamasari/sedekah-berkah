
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
    Layout,
    Settings,
    Search,
    Share2,
    Code,
    ChevronRight,
} from 'lucide-react';
import '../../../../css/superadmin-settings.css';

const settingMenus = [
    { id: 'ss-identitas', number: '01', title: 'Identitas Lembaga', description: 'Nama dan logo lembaga', icon: Building2 },
    { id: 'ss-beranda', number: '02', title: 'Tampilan Beranda', description: 'Konten utama halaman depan', icon: Layout },
    { id: 'ss-about', number: '03', title: 'Tentang Kami', description: 'Konten halaman profil lembaga', icon: Building2 },
    { id: 'ss-program', number: '03', title: 'Program Utama', description: 'Kategori program unggulan', icon: Image },
    { id: 'ss-footer', number: '04', title: 'Informasi Footer', description: 'Profil dan informasi kontak', icon: Globe },
    { id: 'ss-sosial', number: '05', title: 'Media Sosial', description: 'WhatsApp dan akun sosial', icon: Share2 },
    { id: 'ss-seo', number: '06', title: 'SEO & Browser', description: 'Judul, metadata, favicon', icon: Code },
];

export default function SettingsIndex({
    settings = {},
    flash = {},
    programCategories = [],
}) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',

        organization_name: settings.organization_name || 'Sedekah Berkah',
        organization_description: settings.organization_description || '',
        organization_address: settings.organization_address || '',
        organization_email: settings.organization_email || '',
        organization_phone: settings.organization_phone || '',
        organization_website: settings.organization_website || '',
        logo: null,

        hero_title: settings.hero_title || 'Mari Tebarkan Kebaikan Hari Ini.',
        hero_description: settings.hero_description || 'Pilih siapa yang ingin kamu bantu. Kami bantu salurkan dan laporkan setiap kegiatan sedekah.',
        hero_button_text: settings.hero_button_text || 'Jelajahi Program',
        hero_badge_text: settings.hero_badge_text || 'Transparan · Yogyakarta',
        hero_image: null,

        site_title: settings.site_title || 'Sedekah Berkah',
        meta_description: settings.meta_description || '',
        meta_keywords: settings.meta_keywords || '',
        favicon: null,

        whatsapp_number: settings.whatsapp_number || '',
        instagram_url: settings.instagram_url || '',
        facebook_url: settings.facebook_url || '',
        youtube_url: settings.youtube_url || '',
        tiktok_url: settings.tiktok_url || '',

        // Pengaturan Halaman Tentang Kami
        about_badge: settings.about_badge || 'TENTANG KAMI',
        about_title: settings.about_title || 'Satu Kebaikan,\nBanyak Kebahagiaan.',
        about_description: settings.about_description || '',
        about_paragraph_2: settings.about_paragraph_2 || '',
        about_paragraph_3: settings.about_paragraph_3 || '',
        about_privacy: settings.about_privacy || '',
        about_image: null,
        about_image_title: settings.about_image_title || 'Berbagi Kebaikan',
        about_image_description: settings.about_image_description || 'Menebarkan manfaat untuk sesama',
        about_button_text: settings.about_button_text || 'Mulai Bersedekah',
        about_button_url: settings.about_button_url || '/program',
        about_location: settings.about_location || 'Yogyakarta, Indonesia',

        about_value_1_title: settings.about_value_1_title || 'Mudah Bersedekah',
        about_value_1_description: settings.about_value_1_description || '',
        about_value_2_title: settings.about_value_2_title || 'Penyaluran Terarah',
        about_value_2_description: settings.about_value_2_description || '',
        about_value_3_title: settings.about_value_3_title || 'Transparansi',
        about_value_3_description: settings.about_value_3_description || '',

        programs: programCategories.map((category, index) => ({
            id: category.id,
            title: category.display_title || category.name,
            description: category.display_description || '',
            image: null,
            image_path: category.image_path || null,
            sort_order: category.sort_order ?? index + 1,
            is_active: category.is_active ?? true,
        })),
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

    const [faviconPreview, setFaviconPreview] = useState(
        settings.favicon
            ? `/storage/${settings.favicon}`
            : null
    );

    const [aboutPreview, setAboutPreview] = useState(
        settings.about_image
            ? `/storage/${settings.about_image}`
            : null
    );
    const [activeSection, setActiveSection] = useState('ss-identitas');

    useEffect(() => {
        return () => {
            if (logoPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(logoPreview);
            }
            if (heroPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(heroPreview);
            }
            if (faviconPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(faviconPreview);
            }
            if (aboutPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(aboutPreview);
            }
        };
    }, [logoPreview, heroPreview, faviconPreview, aboutPreview]);

    
useEffect(() => {
    const sections = settingMenus
        .map(menu => document.getElementById(menu.id))
        .filter(Boolean);

    function updateActiveSection() {
        const offset = 190;
        let currentSection = sections[0];

        sections.forEach(section => {
            const position = section.getBoundingClientRect().top;

            if (position <= offset) {
                currentSection = section;
            }
        });

        if (currentSection) {
            setActiveSection(currentSection.id);
        }
    }

    window.addEventListener('scroll', updateActiveSection, {
        passive: true,
    });

    updateActiveSection();

    return () => {
        window.removeEventListener('scroll', updateActiveSection);
    };
}, []);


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

    function handleFaviconChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        setData('favicon', file);
        setFaviconPreview(URL.createObjectURL(file));
    }
    function handleAboutImageChange(event) {
        const file = event.target.files[0];
        if (!file) return;
    
        setData('about_image', file);
        setAboutPreview(URL.createObjectURL(file));
    }

    function handleProgramChange(index, field, value) {
        const programs = [...data.programs];
        programs[index] = {
            ...programs[index],
            [field]: value,
        };
        setData('programs', programs);
    }

    function handleProgramImage(index, event) {
        const file = event.target.files[0];
        if (!file) return;

        handleProgramChange(index, 'image', file);
    }

    function goToSection(id) {
        setActiveSection(id);
        document.getElementById(id)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    }

    function submit(event) {
        event.preventDefault();

        post('/superadmin/pengaturan', {
            forceFormData: true,
            preserveScroll: true,
        });
    }

    return (
        <SuperadminLayout title="Pengaturan Sistem" activeMenu="settings">
            <Head title="Pengaturan Sistem" />

            <div className="ss-page">
                <div className="ss-heading">
                    <div>
                        <span className="ss-eyebrow">KONFIGURASI APLIKASI</span>
                        <h1>Pengaturan Sistem</h1>
                        <p>
                            Kelola identitas, informasi, dan tampilan website
                            Sedekah Berkah melalui satu halaman pengaturan.
                        </p>
                    </div>
                </div>

                {flash?.success && (
                    <div className="ss-success" role="status">
                        <span>✓</span>
                        {flash.success}
                    </div>
                )}

                <form onSubmit={submit}>
                    <div className="ss-settings-layout">

                        <aside className="ss-settings-nav">
                            <div className="ss-nav-title">
                                <Settings size={19} />
                                <div>
                                    <h3>Menu Pengaturan</h3>
                                    <p>Pilih kategori pengaturan</p>
                                </div>
                            </div>

                            <div className="ss-nav-list">
                                {settingMenus.map(menu => {
                                    const Icon = menu.icon;

                                    return (
                                        <button
                                            type="button"
                                            key={menu.id}
                                            className={`ss-nav-item ${activeSection === menu.id ? 'active' : ''}`}
                                            onClick={() => goToSection(menu.id)}
                                        >
                                            <span className="ss-nav-icon">
                                                <Icon size={18} />
                                            </span>

                                            <span className="ss-nav-text">
                                                <strong>{menu.title}</strong>
                                                <small>{menu.description}</small>
                                            </span>

                                            <ChevronRight size={16} className="ss-nav-arrow" />
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="ss-nav-help">
                                <Search size={18} />
                                <strong>Butuh mengubah sesuatu?</strong>
                                <p>
                                    Pilih kategori di atas untuk langsung menuju
                                    pengaturan yang kamu cari.
                                </p>
                            </div>
                        </aside>

                        <div className="ss-settings-content">

                            {/* IDENTITAS LEMBAGA */}
                            <section className="ss-card" id="ss-identitas">
                                <div className="ss-card-heading">
                                    <Building2 size={21} />
                                    <div>
                                        <h2>Identitas Lembaga</h2>
                                        <p>
                                            Informasi dasar yang menunjukkan identitas
                                            resmi lembaga Sedekah Berkah.
                                        </p>
                                    </div>
                                </div>

                                <div className="ss-subsection-heading">
                                    <h3>Logo dan Nama Lembaga</h3>
                                    <p>
                                        Informasi ini digunakan untuk memperkenalkan identitas resmi
                                        lembaga kepada pengunjung website.
                                    </p>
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
                                            placeholder="Masukkan nama lembaga"
                                            required
                                        />
                                        {errors.organization_name && (
                                            <small className="ss-error">{errors.organization_name}</small>
                                        )}
                                    </div>
                                </div>
                            </section>

                            {/* TAMPILAN BERANDA */}
                            <section className="ss-card" id="ss-beranda">
                                <div className="ss-card-heading">
                                    <Layout size={21} />
                                    <div>
                                        <h2>Tampilan Beranda</h2>
                                        <p>
                                            Atur tulisan dan gambar utama yang tampil
                                            pada bagian Hero halaman depan website.
                                        </p>
                                    </div>
                                </div>

                                <div className="ss-subsection-heading">
                                    <h3>Konten Utama Halaman Depan</h3>
                                    <p>
                                        Perubahan pada bagian ini akan memengaruhi
                                        tampilan awal yang dilihat pengunjung.
                                    </p>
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
                                    <div className="ss-logo-preview ss-hero-preview">
                                        {heroPreview ? (
                                            <img src={heroPreview} alt="Gambar Hero" />
                                        ) : (
                                            <Image size={36} />
                                        )}
                                    </div>

                                    <div>
                                        <strong>Gambar Hero</strong>
                                        <p>
                                            Gambar utama halaman beranda.
                                            Format JPG, PNG, atau WEBP. Maksimal 2 MB.
                                        </p>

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

                            
                            {/* TENTANG KAMI */}
                            <section className="ss-card" id="ss-about">
                                <div className="ss-card-heading">
                                    <Building2 size={21} />
                                    <div>
                                        <h2>Tentang Kami</h2>
                                        <p>
                                            Kelola seluruh informasi yang ditampilkan pada halaman
                                            Tentang Kami website Sedekah Berkah.
                                        </p>
                                    </div>
                                </div>

                                <div className="ss-subsection-heading">
                                    <h3>Konten Utama</h3>
                                    <p>Atur judul, deskripsi, dan informasi lembaga.</p>
                                </div>

                                <div className="ss-form-grid">
                                    <div className="ss-field ss-full">
                                        <label>Badge / Label</label>
                                        <input
                                            value={data.about_badge}
                                            onChange={e => setData('about_badge', e.target.value)}
                                        />
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Judul Halaman</label>
                                        <textarea
                                            rows="2"
                                            value={data.about_title}
                                            onChange={e => setData('about_title', e.target.value)}
                                        />
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Deskripsi Utama</label>
                                        <textarea
                                            rows="4"
                                            value={data.about_description}
                                            onChange={e => setData('about_description', e.target.value)}
                                        />
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Paragraf Kedua</label>
                                        <textarea
                                            rows="4"
                                            value={data.about_paragraph_2}
                                            onChange={e => setData('about_paragraph_2', e.target.value)}
                                        />
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Paragraf Ketiga</label>
                                        <textarea
                                            rows="4"
                                            value={data.about_paragraph_3}
                                            onChange={e => setData('about_paragraph_3', e.target.value)}
                                        />
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Komitmen / Privasi</label>
                                        <textarea
                                            rows="3"
                                            value={data.about_privacy}
                                            onChange={e => setData('about_privacy', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="ss-subsection-heading">
                                    <h3>Gambar dan Keterangan</h3>
                                    <p>Atur gambar utama serta tulisan yang muncul pada gambar.</p>
                                </div>

                                <div className="ss-logo-section">
                                    <div className="ss-logo-preview ss-hero-preview">
                                        {aboutPreview ? (
                                            <img src={aboutPreview} alt="Gambar Tentang Kami" />
                                        ) : (
                                            <Image size={36} />
                                        )}
                                    </div>

                                    <div>
                                        <strong>Gambar Tentang Kami</strong>
                                        <p>Format JPG, PNG, atau WEBP. Maksimal 2 MB.</p>

                                        <label className="ss-upload-button">
                                            <Upload size={16} />
                                            Pilih Gambar
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={handleAboutImageChange}
                                                hidden
                                            />
                                        </label>

                                        {errors.about_image && (
                                            <small className="ss-error">{errors.about_image}</small>
                                        )}
                                    </div>
                                </div>

                                <div className="ss-form-grid">
                                    <div className="ss-field">
                                        <label>Judul pada Gambar</label>
                                        <input
                                            value={data.about_image_title}
                                            onChange={e => setData('about_image_title', e.target.value)}
                                        />
                                    </div>

                                    <div className="ss-field">
                                        <label>Keterangan pada Gambar</label>
                                        <input
                                            value={data.about_image_description}
                                            onChange={e => setData('about_image_description', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="ss-subsection-heading">
                                    <h3>Tombol dan Lokasi</h3>
                                    <p>Atur tombol ajakan bersedekah dan informasi lokasi lembaga.</p>
                                </div>

                                <div className="ss-form-grid">
                                    <div className="ss-field">
                                        <label>Teks Tombol</label>
                                        <input
                                            value={data.about_button_text}
                                            onChange={e => setData('about_button_text', e.target.value)}
                                        />
                                    </div>

                                    <div className="ss-field">
                                        <label>URL Tombol</label>
                                        <input
                                            value={data.about_button_url}
                                            onChange={e => setData('about_button_url', e.target.value)}
                                            placeholder="/program"
                                        />
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Lokasi</label>
                                        <input
                                            value={data.about_location}
                                            onChange={e => setData('about_location', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="ss-subsection-heading">
                                    <h3>Kartu Nilai Lembaga</h3>
                                    <p>Atur tiga nilai utama yang ditampilkan di halaman Tentang Kami.</p>
                                </div>

                                {[1, 2, 3].map(number => (
                                    <div className="ss-program-item" key={number}>
                                        <div className="ss-program-heading">
                                            <span>NILAI {String(number).padStart(2, '0')}</span>
                                            <h3>{data[`about_value_${number}_title`]}</h3>
                                        </div>

                                        <div className="ss-form-grid">
                                            <div className="ss-field ss-full">
                                                <label>Judul Nilai</label>
                                                <input
                                                    value={data[`about_value_${number}_title`]}
                                                    onChange={e => setData(
                                                        `about_value_${number}_title`,
                                                        e.target.value
                                                    )}
                                                />
                                            </div>

                                            <div className="ss-field ss-full">
                                                <label>Deskripsi Nilai</label>
                                                <textarea
                                                    rows="3"
                                                    value={data[`about_value_${number}_description`]}
                                                    onChange={e => setData(
                                                        `about_value_${number}_description`,
                                                        e.target.value
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </section>

                            {/* PROGRAM UTAMA */}
                            <section className="ss-card" id="ss-program">
                                <div className="ss-card-heading">
                                    <Image size={21} />
                                    <div>
                                        <h2>Program Utama</h2>
                                        <p>
                                            Kelola kategori program yang ditampilkan
                                            pada halaman beranda website.
                                        </p>
                                    </div>
                                </div>

                                <div className="ss-subsection-heading">
                                    <h3>Pengaturan Kategori Program</h3>
                                    <p>
                                        Ubah nama, deskripsi, gambar, urutan tampil,
                                        dan status masing-masing program.
                                    </p>
                                </div>

                                {data.programs.length === 0 ? (
                                    <div className="ss-empty">
                                        <Image size={28} />
                                        <strong>Belum ada kategori program</strong>
                                        <p>
                                            Tambahkan kategori melalui menu
                                            pengelolaan kategori kampanye.
                                        </p>
                                    </div>
                                ) : (
                                    data.programs.map((program, index) => (
                                        <div key={program.id} className="ss-program-item">
                                            <div className="ss-program-heading">
                                                <span>PROGRAM {String(index + 1).padStart(2, '0')}</span>
                                                <h3>{program.title || `Program ${index + 1}`}</h3>
                                            </div>

                                            <div className="ss-form-grid">
                                                <div className="ss-field ss-full">
                                                    <label>Nama Program</label>
                                                    <input
                                                        value={program.title}
                                                        onChange={e => handleProgramChange(index, 'title', e.target.value)}
                                                        placeholder="Nama program"
                                                    />
                                                    {errors[`programs.${index}.title`] && (
                                                        <small className="ss-error">{errors[`programs.${index}.title`]}</small>
                                                    )}
                                                </div>

                                                <div className="ss-field ss-full">
                                                    <label>Deskripsi Program</label>
                                                    <textarea
                                                        rows="3"
                                                        value={program.description}
                                                        onChange={e => handleProgramChange(index, 'description', e.target.value)}
                                                        placeholder="Deskripsi singkat program"
                                                    />
                                                    {errors[`programs.${index}.description`] && (
                                                        <small className="ss-error">{errors[`programs.${index}.description`]}</small>
                                                    )}
                                                </div>

                                                <div className="ss-field">
                                                    <label>Urutan Tampil</label>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={program.sort_order}
                                                        onChange={e => handleProgramChange(index, 'sort_order', e.target.value)}
                                                    />
                                                </div>

                                                <div className="ss-field">
                                                    <label>Status Program</label>
                                                    <select
                                                        value={program.is_active ? '1' : '0'}
                                                        onChange={e => handleProgramChange(index, 'is_active', e.target.value === '1')}
                                                    >
                                                        <option value="1">Tampilkan</option>
                                                        <option value="0">Sembunyikan</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="ss-logo-section">
                                                <div className="ss-logo-preview ss-program-preview">
                                                    {program.image instanceof File ? (
                                                        <img
                                                            src={URL.createObjectURL(program.image)}
                                                            alt={program.title}
                                                        />
                                                    ) : program.image_path ? (
                                                        <img
                                                            src={`/storage/${program.image_path}`}
                                                            alt={program.title}
                                                        />
                                                    ) : (
                                                        <Image size={36} />
                                                    )}
                                                </div>

                                                <div>
                                                    <strong>Gambar Program</strong>
                                                    <p>Format JPG, PNG, atau WEBP. Maksimal 2 MB.</p>
                                                    <label className="ss-upload-button">
                                                        <Upload size={16} />
                                                        Pilih Gambar
                                                        <input
                                                            type="file"
                                                            accept="image/jpeg,image/png,image/webp"
                                                            hidden
                                                            onChange={e => handleProgramImage(index, e)}
                                                        />
                                                    </label>
                                                    {errors[`programs.${index}.image`] && (
                                                        <small className="ss-error">{errors[`programs.${index}.image`]}</small>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </section>

                            {/* INFORMASI FOOTER */}
                            <section className="ss-card" id="ss-footer">
                                <div className="ss-card-heading">
                                    <Globe size={21} />
                                    <div>
                                        <h2>Informasi Footer</h2>
                                        <p>
                                            Atur profil singkat dan informasi kontak
                                            yang ditampilkan di bagian bawah website.
                                        </p>
                                    </div>
                                </div>
                                <div className="ss-subsection-heading">
                                    <h3>Profil dan Informasi Kontak</h3>
                                    <p>
                                        Informasi ini ditampilkan pada bagian footer website
                                        agar pengunjung dapat mengenal lembaga dan menghubunginya.
                                    </p>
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
                                        <label><Phone size={15} /> Nomor Telepon</label>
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

                            {/* MEDIA SOSIAL */}
                            <section className="ss-card" id="ss-sosial">
                                <div className="ss-card-heading">
                                    <Share2 size={21} />
                                    <div>
                                        <h2>Media Sosial & Kontak</h2>
                                        <p>
                                            Atur nomor WhatsApp dan tautan akun
                                            media sosial resmi lembaga.
                                        </p>
                                    </div>
                                </div>
                                <div className="ss-subsection-heading">
                                    <h3>Kontak dan Akun Media Sosial</h3>
                                    <p>
                                        Atur informasi kontak resmi dan tautan media sosial
                                        agar pengunjung dapat terhubung dengan lembaga.
                                    </p>
                                </div>
                                <div className="ss-form-grid">
                                    <div className="ss-field ss-full">
                                        <label>Nomor WhatsApp</label>
                                        <input
                                            type="text"
                                            value={data.whatsapp_number}
                                            onChange={e => setData('whatsapp_number', e.target.value)}
                                            placeholder="Contoh: 6281234567890"
                                        />
                                        {errors.whatsapp_number && (
                                            <small className="ss-error">{errors.whatsapp_number}</small>
                                        )}
                                        <small>Gunakan kode negara 62, tanpa tanda + atau spasi.</small>
                                    </div>

                                    <div className="ss-field">
                                        <label>Instagram</label>
                                        <input
                                            type="url"
                                            value={data.instagram_url}
                                            onChange={e => setData('instagram_url', e.target.value)}
                                            placeholder="https://instagram.com/username"
                                        />
                                        {errors.instagram_url && (
                                            <small className="ss-error">{errors.instagram_url}</small>
                                        )}
                                    </div>

                                    <div className="ss-field">
                                        <label>Facebook</label>
                                        <input
                                            type="url"
                                            value={data.facebook_url}
                                            onChange={e => setData('facebook_url', e.target.value)}
                                            placeholder="https://facebook.com/halaman"
                                        />
                                        {errors.facebook_url && (
                                            <small className="ss-error">{errors.facebook_url}</small>
                                        )}
                                    </div>

                                    <div className="ss-field">
                                        <label>YouTube</label>
                                        <input
                                            type="url"
                                            value={data.youtube_url}
                                            onChange={e => setData('youtube_url', e.target.value)}
                                            placeholder="https://youtube.com/@channel"
                                        />
                                        {errors.youtube_url && (
                                            <small className="ss-error">{errors.youtube_url}</small>
                                        )}
                                    </div>

                                    <div className="ss-field">
                                        <label>TikTok</label>
                                        <input
                                            type="url"
                                            value={data.tiktok_url}
                                            onChange={e => setData('tiktok_url', e.target.value)}
                                            placeholder="https://tiktok.com/@username"
                                        />
                                        {errors.tiktok_url && (
                                            <small className="ss-error">{errors.tiktok_url}</small>
                                        )}
                                    </div>
                                </div>
                            </section>

                            {/* SEO DAN IDENTITAS BROWSER */}
                            <section className="ss-card" id="ss-seo">
                                <div className="ss-card-heading">
                                    <Code size={21} />
                                    <div>
                                        <h2>SEO & Identitas Browser</h2>
                                        <p>
                                            Atur informasi website yang dibaca mesin
                                            pencari dan ditampilkan pada tab browser.
                                        </p>
                                    </div>
                                </div>
                                <div className="ss-subsection-heading">
                                    <h3>Optimasi Mesin Pencari dan Identitas Website</h3>
                                    <p>
                                        Kelola judul website, deskripsi pencarian, kata kunci,
                                        dan ikon yang muncul pada tab browser.
                                    </p>
                                </div>
                                <div className="ss-form-grid">
                                    <div className="ss-field ss-full">
                                        <label>Judul Website</label>
                                        <input
                                            value={data.site_title}
                                            onChange={e => setData('site_title', e.target.value)}
                                            placeholder="Sedekah Berkah - Tebarkan Kebaikan"
                                        />
                                        {errors.site_title && (
                                            <small className="ss-error">{errors.site_title}</small>
                                        )}
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Meta Description</label>
                                        <textarea
                                            rows="3"
                                            value={data.meta_description}
                                            onChange={e => setData('meta_description', e.target.value)}
                                            placeholder="Deskripsi singkat website untuk mesin pencari..."
                                        />
                                        {errors.meta_description && (
                                            <small className="ss-error">{errors.meta_description}</small>
                                        )}
                                        <small>Disarankan sekitar 150–160 karakter.</small>
                                    </div>

                                    <div className="ss-field ss-full">
                                        <label>Meta Keywords</label>
                                        <textarea
                                            rows="2"
                                            value={data.meta_keywords}
                                            onChange={e => setData('meta_keywords', e.target.value)}
                                            placeholder="sedekah, donasi, bantuan sosial, Sedekah Berkah"
                                        />
                                        {errors.meta_keywords && (
                                            <small className="ss-error">{errors.meta_keywords}</small>
                                        )}
                                        <small>Pisahkan setiap kata kunci dengan koma.</small>
                                    </div>
                                </div>

                                <div className="ss-logo-section">
                                    <div className="ss-logo-preview">
                                        {faviconPreview ? (
                                            <img src={faviconPreview} alt="Favicon website" />
                                        ) : (
                                            <Globe size={36} />
                                        )}
                                    </div>

                                    <div>
                                        <strong>Favicon Website</strong>
                                        <p>
                                            Ikon kecil yang muncul pada tab browser.
                                            Format PNG, JPG, atau WEBP. Maksimal 1 MB.
                                        </p>

                                        <label className="ss-upload-button">
                                            <Upload size={16} />
                                            Pilih Favicon
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={handleFaviconChange}
                                                hidden
                                            />
                                        </label>

                                        {errors.favicon && (
                                            <small className="ss-error">{errors.favicon}</small>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <div className="ss-actions">
                                <button type="submit" disabled={processing}>
                                    <Save size={17} />
                                    {processing ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
                                </button>
                            </div>

                        </div>
                    </div>
                </form>
            </div>
        </SuperadminLayout>
    );
}
