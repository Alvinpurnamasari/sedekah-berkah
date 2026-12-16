
import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import '../../../css/home.css';
import PublicLayout from '../../Components/PublicLayout';

const programImages = [
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=85',
];

const photos = [
    [
        'Kunjungan relawan ke rumah warga',
        'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=85',
    ],
    [
        'Paket sembako untuk warga',
        'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=85',
    ],
    [
        'Makanan untuk sesama',
        'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=85',
    ],
    [
        'Kepedulian untuk pekerja jalanan',
        'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=85',
    ],
    [
        'Persiapan bantuan bersama relawan',
        'https://images.unsplash.com/photo-1594708767771-a7502209ff51?auto=format&fit=crop&w=800&q=85',
    ],
    [
        'Makanan siap dibagikan',
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=85',
    ],
];

const rupiah = (n) =>
    new Intl.NumberFormat('id-ID').format(n);

export default function Home() {
    const [amount, setAmount] = useState(10000);

    const { props } = usePage();

    const organization = props.organization || {};
    const campaigns = props.campaigns || [];
    const stories = props.stories || [];
    const documentationPhotos = props.documentationPhotos || [];
    const programCategories = props.programCategories || [];
    const stats = props.stats || {};
    const transparency = props.transparency || {};

    const organizationName =
        organization.organization_name || 'Sedekah Berkah';

    const organizationDescription =
        organization.organization_description ||
        'Sedekah Berkah adalah platform sedekah digital yang berfokus pada penyaluran bantuan secara terarah dan transparan di Yogyakarta.';

    // Pengaturan Hero dari Superadmin
    const heroTitle =
    organization.hero_title || 'Mari Tebarkan Kebaikan Hari Ini.';

    const heroDescription =
    organization.hero_description ||
    'Pilih siapa yang ingin kamu bantu. Kami bantu salurkan dan laporkan setiap kegiatan sedekah.';

    const heroButtonText =
    organization.hero_button_text || 'Jelajahi Program';

    const heroBadgeText =
    organization.hero_badge_text || 'Transparan · Yogyakarta';

    const heroImage = organization.hero_image
    ? `/storage/${organization.hero_image}`
    : 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=85';
        return (
            <PublicLayout>
                <Head title={organization.site_title || organizationName} />
        

            <main>
                {/* HERO */}
                <section className="sb-hero" id="beranda">
                    <div className="sb-container sb-hero-grid">
                        <div className="sb-hero-copy">
                            <span className="sb-eyebrow">
                                ♧ &nbsp; {heroBadgeText}
                            </span>

                            <h1>
                                {heroTitle.split(/(Kebaikan)/i).map((part, index) =>
                                    part.toLowerCase() === 'kebaikan' ? (
                                        <span key={index}>{part}</span>
                                    ) : (
                                        part
                                    )
                                )}
                            </h1>

                            <p className="sb-hero-description">
                                {heroDescription}
                            </p>

                            <a href="#program" className="sb-button sb-explore">
                                {heroButtonText} →
                            </a>

                            <div className="sb-donation-box" id="sedekah">
                                <strong>Sedekah cepat</strong>

                                <div className="sb-amounts">
                                    {[5000, 10000, 25000, 50000].map((n) => (
                                        <button
                                            key={n}
                                            className={
                                                amount === n
                                                    ? 'sb-amount active'
                                                    : 'sb-amount'
                                            }
                                            onClick={() => setAmount(n)}
                                        >
                                            {rupiah(n)}
                                        </button>
                                    ))}
                                </div>

                                <Link
                                    href={`/checkout/jumat-berkah?amount=${amount}`}
                                    className="sb-button sb-donate-button"
                                >
                                    Sedekah Sekarang Rp{rupiah(amount)} →
                                </Link>
                            </div>
                        </div>

                        <div className="sb-hero-visual">
                        <img
                            className="sb-hero-image"
                            src={heroImage}
                            alt="Ilustrasi kegiatan membantu sesama"
                        />

                            <div className="sb-hero-floating">
                                <div className="sb-floating-top">
                                    Jumat Berkah minggu ini <b>DEMO</b>
                                </div>

                                <strong>Rp3.725.000</strong>

                                <div className="sb-progress">
                                    <span style={{ width: '75%' }} />
                                </div>

                                <small>
                                    Contoh data simulasi, bukan transaksi nyata
                                </small>
                            </div>
                        </div>
                    </div>
                </section>

                {/* STATISTIK */}
                <section className="sb-container sb-stats">
                    <div>
                        <span>Total sedekah</span>
                        <strong>Rp{rupiah(Number(stats.totalSedekah || 0))}</strong>
                    </div>

                    <div>
                        <span>Telah disalurkan</span>
                        <strong>Rp{rupiah(Number(stats.totalDisalurkan || 0))}</strong>
                    </div>

                    <div>
                        <span>Penerima manfaat</span>
                        <strong>{rupiah(Number(stats.totalPenerima || 0))}</strong>
                    </div>

                    <div>
                        <span>Pensedekah</span>
                        <strong>{rupiah(Number(stats.totalPensedekah || 0))}</strong>
                    </div>

                    <small>
                        Data berdasarkan donasi berhasil dan laporan penyaluran yang telah dipublikasikan.
                    </small>
                </section>

                {/* PROGRAM */}
                <section
                    className="sb-section sb-program-section"
                    id="program"
                >
                    <div className="sb-container">
                        <div className="sb-section-heading left">
                            <label>PROGRAM UTAMA</label>
                            <h2>Tiga jalan kebaikan</h2>
                            <p>
                                Pilih program, lalu tentukan sendiri siapa yang
                                ingin kamu bantu.
                            </p>
                        </div>

                        <div className="sb-program-grid">
                            {programCategories.length > 0 ? (
                                programCategories.map((program, index) => (
                                    <Link
                                        href="/program"
                                        className="sb-program-card sb-program-shortcut"
                                        key={program.id}
                                    >
                                        <span className="sb-program-number">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>

                                        <div>
                                            <h3>{program.name}</h3>
                                            <p>Jelajahi kategori sedekah ini</p>
                                        </div>

                                        <span className="sb-program-arrow">→</span>
                                    </Link>
                                ))
                            ) : (
                                <p className="sb-demo-note">
                                    Belum ada kategori program dengan kampanye yang dipublikasikan.
                                </p>
                            )}
                        </div>

                    </div>
                </section>

                {/* KAMPANYE */}
                <section className="sb-section sb-campaign-section">
                    <div className="sb-container">
                        <div className="sb-section-title-row">
                            <div className="sb-section-heading left">
                                <label>SALURKAN KEBAIKAN</label>
                                <h2>Kampanye yang sedang berlangsung</h2>
                                <p>
                                    Dukung target penerima manfaat melalui
                                    kampanye pilihan.
                                </p>
                            </div>

                            <Link
                                href="/program/jumat-berkah"
                                className="sb-outline-button"
                            >
                                Semua Program
                            </Link>
                        </div>

                        <div className="sb-campaign-grid">
                            {campaigns.length > 0 ? (
                                campaigns.map((c) => {
                                    const collected = Number(c.collected_amount || 0);
                                    const target = Number(c.target_amount || 0);
                                    const progress = target > 0
                                        ? Math.min(100, Math.round((collected / target) * 100))
                                        : 0;

                                    return (
                                        <article
                                            className="sb-campaign-card"
                                            key={c.id}
                                        >
                                            <img
                                                src={
                                                    c.image
                                                        ? `/storage/${c.image}`
                                                        : "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=85"
                                                }
                                                alt={c.title}
                                                onError={(e) => {
                                                    e.currentTarget.src =
                                                        "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=85";
                                                }}
                                            />

                                            <div className="sb-campaign-body">
                                                <div className="sb-chip-row">
                                                    <span className="sb-chip">
                                                        {c.category_name || 'Program Sedekah'}
                                                    </span>

                                                    <span className="sb-chip muted-chip">
                                                        Berlangsung
                                                    </span>
                                                </div>

                                                <h3>{c.title}</h3>

                                                <p className="sb-location">
                                                    ⌖ &nbsp;{c.location}
                                                </p>

                                                <div className="sb-fund-row">
                                                    <b>Rp{rupiah(collected)}</b>
                                                    <span>
                                                        dari Rp{rupiah(target)}
                                                    </span>
                                                </div>

                                                <div className="sb-progress">
                                                    <span
                                                        style={{
                                                            width: `${progress}%`,
                                                        }}
                                                    />
                                                </div>

                                                <p className="sb-campaign-meta">
                                                    {progress}% tercapai · {Number(c.donation_count || 0)} donatur · target {Number(c.target_beneficiaries || 0)} penerima
                                                </p>

                                                <div className="sb-card-actions">
                                                    <Link
                                                        href={`/program/${c.slug}`}
                                                        className="sb-outline-button"
                                                    >
                                                        Lihat Detail
                                                    </Link>

                                                    <Link
                                                        href={`/checkout/${c.slug}`}
                                                        className="sb-button"
                                                    >
                                                        Sedekah
                                                    </Link>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })
                            ) : (
                                <p className="sb-demo-note">
                                    Belum ada kampanye yang dipublikasikan.
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* LAPORAN TRANSPARANSI */}
                <section className="sb-section">
                    <div className="sb-container sb-info-grid">
                        <div className="sb-info-card">
                            <label>TERBUKA DAN BERTANGGUNG JAWAB</label>
                            <h2>Laporan transparansi</h2>

                            <p>
                                Setiap rupiah dapat ditelusuri: dana terkumpul,
                                disalurkan, belum disalurkan, dan dukungan
                                operasional.
                            </p>

                            <div className="sb-money-grid">
                                <div>
                                    <span>Terkumpul</span>
                                    <b>Rp{rupiah(transparency.donationTotal || 0)}</b>
                                </div>

                                <div>
                                    <span>Disalurkan</span>
                                    <b>Rp{rupiah(transparency.totalUse || 0)}</b>
                                </div>

                                <div>
                                    <span>Belum disalurkan</span>
                                    <b>Rp{rupiah(transparency.remainingTotal || 0)}</b>
                                </div>

                                <div>
                                    <span>Dukungan operasional</span>
                                    <b>Rp{rupiah(transparency.operationalSupportTotal || 0)}</b>
                                </div>
                            </div>

                            <Link href="/transparansi" className="sb-button">
                                Buka Laporan Lengkap →
                            </Link>

                            <small>* Data donasi berhasil dan laporan penyaluran yang telah dipublikasikan.</small>
                        </div>

                        <div className="sb-info-card sb-story">
                            <label>CERITA KEBAIKAN</label>
                            <h2>Setiap bantuan punya arti.</h2>

                            {stories.length > 0 ? (
                                stories.map((story) => (
                                    <div className="sb-quote" key={story.id}>
                                        <strong>{story.title}</strong>

                                        {story.distribution?.location && (
                                            <small>
                                                Lokasi: {story.distribution.location}
                                            </small>
                                        )}

                                        <Link href={`/cerita-kebaikan/${story.id}`}>
                                            Baca cerita →
                                        </Link>
                                    </div>
                                ))
                            ) : (
                                <p>
                                    Cerita kebaikan akan ditampilkan setelah dipublikasikan.
                                </p>
                            )}

                            <Link href="/cerita-kebaikan" className="sb-button">
                                Lihat semua cerita
                            </Link>
                        </div>
                    </div>
                </section>

                {/* DOKUMENTASI */}
                <section className="sb-section sb-documentation">
                    <div className="sb-container">
                        <div className="sb-section-title-row">
                            <div className="sb-section-heading left">
                                <label>BUKTI KEGIATAN</label>
                                <h2>Dokumentasi penyaluran</h2>
                                <p>Dokumentasi kegiatan penyaluran yang telah dipublikasikan.</p>
                            </div>

                            <Link
                                href="/transparansi"
                                className="sb-outline-button"
                            >
                                Lihat Laporan
                            </Link>
                        </div>

                        <div className="sb-photo-grid">
                            {documentationPhotos.length > 0 ? (
                                documentationPhotos.map((photo) => (
                                    <article
                                        className="sb-photo-card"
                                        key={photo.id}
                                    >
                                        <img
                                            src={photo.url}
                                            alt={photo.caption || 'Dokumentasi penyaluran'}
                                            loading="lazy"
                                        />
                                        <div>
                                            <b>
                                                {photo.caption || 'Dokumentasi penyaluran'}
                                            </b>
                                            <small>{photo.program_title || 'Program penyaluran'}</small>
                                        </div>
                                    </article>
                                ))
                            ) : (
                                <p>
                                    Dokumentasi penyaluran belum tersedia.
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* TENTANG KAMI */}
                <section className="sb-about" id="tentang">
                    <div className="sb-container sb-about-inner">
                        <div>
                            <label>
                                TENTANG {organizationName.toUpperCase()}
                            </label>

                            <h2>Satu kebaikan, banyak kebahagiaan.</h2>

                            <p>{organizationDescription}</p>
                        </div>

                        <Link href="/transparansi" className="sb-button">
                            Kenali laporan kami →
                        </Link>
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
