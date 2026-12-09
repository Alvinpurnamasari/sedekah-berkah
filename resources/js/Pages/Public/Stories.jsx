import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    HeartHandshake,
    BookOpen,
    Camera,
    ShieldCheck,
    ArrowRight,
    MapPin,
    CalendarDays,
    Users,
    Wallet,
    Video,
} from 'lucide-react';
import PublicLayout from '../../Components/PublicLayout';

export default function Stories({ stories = [] }) {
    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

    return (
        <PublicLayout>
            <Head title="Cerita Kebaikan - Sedekah Berkah" />

            <main style={{ background: '#faf7ee', minHeight: '75vh' }}>
                <section style={{ padding: '80px 0 90px' }}>
                    <div
                        className="sb-container"
                        style={{ maxWidth: 1100, margin: '0 auto' }}
                    >
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '9px 16px',
                                borderRadius: 30,
                                background: '#e8f3e9',
                                color: '#176b43',
                                fontSize: 13,
                                fontWeight: 700,
                                marginBottom: 24,
                            }}
                        >
                            <HeartHandshake size={17} />
                            CERITA KEBAIKAN
                        </div>

                        <div style={{ maxWidth: 760, marginBottom: 42 }}>
                            <h1
                                style={{
                                    color: '#20352a',
                                    fontSize: 'clamp(36px, 6vw, 58px)',
                                    lineHeight: 1.12,
                                    letterSpacing: '-2px',
                                    margin: '0 0 20px',
                                    fontWeight: 800,
                                }}
                            >
                                Setiap Kebaikan Punya Cerita.
                            </h1>

                            <p
                                style={{
                                    color: '#78837b',
                                    fontSize: 17,
                                    lineHeight: 1.8,
                                    margin: 0,
                                }}
                            >
                                Di balik setiap sedekah, ada kepedulian dan
                                harapan untuk sesama. Lihat dokumentasi kegiatan
                                penyaluran Sedekah Berkah yang telah
                                dipublikasikan.
                            </p>
                        </div>

                        {stories.length > 0 ? (
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
                                    gap: 26,
                                }}
                            >
                                {stories.map((story) => (
                                    <article
                                        key={story.id}
                                        style={{
                                            background: '#fff',
                                            border: '1px solid #e9eee8',
                                            borderRadius: 22,
                                            overflow: 'hidden',
                                            boxShadow:
                                                '0 12px 35px rgba(24, 64, 42, 0.05)',
                                        }}
                                    >
                                        {story.documents?.length > 0 && (
                                            <div
                                                style={{
                                                    display: 'grid',
                                                    gridTemplateColumns:
                                                        story.documents.length > 1
                                                            ? 'repeat(2, 1fr)'
                                                            : '1fr',
                                                    gap: 3,
                                                    background: '#eef3ed',
                                                }}
                                            >
                                                {story.documents.map((document) => (
                                                    <div
                                                        key={document.id}
                                                        style={{
                                                            position: 'relative',
                                                            minHeight: 210,
                                                            background: '#eef3ed',
                                                        }}
                                                    >
                                                        {document.file_type === 'photo' ? (
                                                            <img
                                                                src={document.url}
                                                                alt={
                                                                    document.caption ||
                                                                    story.title
                                                                }
                                                                loading="lazy"
                                                                style={{
                                                                    width: '100%',
                                                                    height: 230,
                                                                    objectFit: 'contain',
                                                                    objectPosition: 'center',
                                                                    backgroundColor: '#ffffff',
                                                                    display: 'block',
                                                                }}
                                                            />
                                                        ) : (
                                                            <div
                                                                style={{
                                                                    height: 230,
                                                                    display: 'flex',
                                                                    flexDirection: 'column',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    gap: 10,
                                                                    color: '#176b43',
                                                                }}
                                                            >
                                                                <Video size={38} />
                                                                <span
                                                                    style={{
                                                                        fontSize: 13,
                                                                        fontWeight: 700,
                                                                    }}
                                                                >
                                                                    Dokumentasi Video
                                                                </span>
                                                                <a
                                                                    href={document.url}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    style={{
                                                                        color: '#176b43',
                                                                        fontSize: 13,
                                                                    }}
                                                                >
                                                                    Lihat video
                                                                </a>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div style={{ padding: 25 }}>
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 8,
                                                    color: '#176b43',
                                                    fontSize: 12,
                                                    fontWeight: 700,
                                                    marginBottom: 12,
                                                }}
                                            >
                                                <Camera size={16} />
                                                KEGIATAN PENYALURAN
                                            </div>

                                            <h2
                                                style={{
                                                    color: '#243b30',
                                                    fontSize: 22,
                                                    lineHeight: 1.4,
                                                    margin: '0 0 18px',
                                                    fontWeight: 800,
                                                }}
                                            >
                                                {story.title}
                                            </h2>

                                            {story.content && (
                                                <p
                                                    style={{
                                                        color: '#68776d',
                                                        fontSize: 14,
                                                        lineHeight: 1.8,
                                                        margin: '0 0 16px',
                                                        whiteSpace: 'pre-line',
                                                    }}
                                                >
                                                    {story.content.length > 180
                                                        ? `${story.content.substring(0, 180).trim()}...`
                                                        : story.content}
                                                </p>
                                            )}
                                            {story.documents?.some(
                                                (document) => document.caption
                                            ) && (
                                                
                                                <div style={{ marginBottom: 18 }}>
                                                    {story.documents
                                                        .filter((document) => document.caption)
                                                        .map((document) => (
                                                            <p
                                                                key={document.id}
                                                                style={{
                                                                    color: '#78837b',
                                                                    fontSize: 14,
                                                                    lineHeight: 1.7,
                                                                    margin: '0 0 8px',
                                                                }}
                                                            >
                                                                {document.caption}
                                                            </p>
                                                        ))}
                                                </div>
                                            )}
                                            <Link
                                                href={`/cerita-kebaikan/${story.id}`}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 8,
                                                    color: '#176b43',
                                                    fontSize: 14,
                                                    fontWeight: 700,
                                                    textDecoration: 'none',
                                                    marginBottom: 20,
                                                }}
                                            >
                                                Baca Cerita Selengkapnya
                                                <ArrowRight size={17} />
                                            </Link>
                                            <div
                                                style={{
                                                    display: 'grid',
                                                    gap: 12,
                                                    color: '#68776d',
                                                    fontSize: 14,
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 9,
                                                    }}
                                                >
                                                    <CalendarDays size={17} />
                                                    {formatDate(story.distribution?.distribution_date)}
                                                </div>

                                                {story.distribution?.location && (
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 9,
                                                        }}
                                                    >
                                                        <MapPin size={17} />
                                                        {story.distribution.location}
                                                    </div>
                                                )}

                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 9,
                                                    }}
                                                >
                                                    <Users size={17} />
                                                    {story.distribution?.actual_quantity || 0} penerima manfaat
                                                </div>

                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 9,
                                                    }}
                                                >
                                                    <Wallet size={17} />
                                                    {formatRupiah(story.distribution?.total_cost)}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div
                                style={{
                                    background: '#fff',
                                    border: '1px solid #e9eee8',
                                    borderRadius: 26,
                                    padding: '55px 24px',
                                    textAlign: 'center',
                                    boxShadow:
                                        '0 12px 35px rgba(24, 64, 42, 0.05)',
                                }}
                            >
                                <div
                                    style={{
                                        width: 76,
                                        height: 76,
                                        margin: '0 auto 22px',
                                        borderRadius: 24,
                                        background: '#eaf4ec',
                                        color: '#176b43',
                                        display: 'grid',
                                        placeItems: 'center',
                                    }}
                                >
                                    <BookOpen size={34} />
                                </div>

                                <h2
                                    style={{
                                        color: '#243b30',
                                        fontSize: 25,
                                        margin: '0 0 12px',
                                        fontWeight: 800,
                                    }}
                                >
                                    Cerita Kebaikan Segera Hadir
                                </h2>

                                <p
                                    style={{
                                        maxWidth: 550,
                                        margin: '0 auto',
                                        color: '#7b8980',
                                        fontSize: 15,
                                        lineHeight: 1.8,
                                    }}
                                >
                                    Saat ini belum ada cerita kegiatan yang
                                    memenuhi syarat publikasi. Dokumentasi akan
                                    ditampilkan setelah kegiatan disetujui dan
                                    dipublikasikan.
                                </p>

                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        flexWrap: 'wrap',
                                        gap: 12,
                                        marginTop: 28,
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            color: '#52715e',
                                            background: '#f1f6f0',
                                            padding: '11px 15px',
                                            borderRadius: 12,
                                            fontSize: 13,
                                        }}
                                    >
                                        <Camera size={17} />
                                        Dokumentasi kegiatan
                                    </div>

                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            color: '#52715e',
                                            background: '#f1f6f0',
                                            padding: '11px 15px',
                                            borderRadius: 12,
                                            fontSize: 13,
                                        }}
                                    >
                                        <ShieldCheck size={17} />
                                        Menjaga privasi penerima
                                    </div>
                                </div>

                                <div style={{ marginTop: 32 }}>
                                    <Link
                                        href="/program"
                                        className="sb-button"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 9,
                                            textDecoration: 'none',
                                        }}
                                    >
                                        Lihat Program Sedekah
                                        <ArrowRight size={17} />
                                    </Link>
                                </div>
                            </div>
                        )}

                        <p
                            style={{
                                textAlign: 'center',
                                color: '#849087',
                                fontSize: 12,
                                marginTop: 24,
                                lineHeight: 1.7,
                            }}
                        >
                            Identitas dan wajah penerima manfaat akan dijaga
                            dan tidak dipublikasikan tanpa izin.
                        </p>
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
