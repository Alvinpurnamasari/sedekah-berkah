
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Users,
    Wallet,
    Camera,
    Video,
} from 'lucide-react';
import PublicLayout from '../../Components/PublicLayout';

export default function StoryDetail({ story }) {
    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleDateString('id-ID', {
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
            <Head title={`${story.title} - Sedekah Berkah`} />

            <main style={{
                background: '#faf7ee',
                minHeight: '75vh',
                padding: '65px 0 90px',
            }}>
                <div
                    className="sb-container"
                    style={{
                        maxWidth: 850,
                        margin: '0 auto',
                    }}
                >
                    <Link
                        href="/cerita-kebaikan"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            color: '#176b43',
                            textDecoration: 'none',
                            fontWeight: 700,
                            marginBottom: 30,
                        }}
                    >
                        <ArrowLeft size={18} />
                        Kembali ke Cerita Kebaikan
                    </Link>

                    <article style={{
                        background: '#fff',
                        borderRadius: 24,
                        overflow: 'hidden',
                        border: '1px solid #e9eee8',
                        boxShadow: '0 12px 35px rgba(24, 64, 42, 0.05)',
                    }}>
                        <div style={{ padding: 30 }}>
                            <div style={{
                                color: '#176b43',
                                fontSize: 12,
                                fontWeight: 700,
                                marginBottom: 16,
                            }}>
                                CERITA KEBAIKAN
                            </div>

                            <h1 style={{
                                color: '#20352a',
                                fontSize: 'clamp(28px, 5vw, 42px)',
                                lineHeight: 1.25,
                                margin: '0 0 20px',
                                fontWeight: 800,
                            }}>
                                {story.title}
                            </h1>

                            <div style={{
                                display: 'grid',
                                gap: 12,
                                color: '#68776d',
                                fontSize: 14,
                                marginBottom: 28,
                            }}>
                                <div style={{ display: 'flex', gap: 9 }}>
                                    <CalendarDays size={17} />
                                    {formatDate(story.published_at)}
                                </div>

                                {story.distribution?.location && (
                                    <div style={{ display: 'flex', gap: 9 }}>
                                        <MapPin size={17} />
                                        {story.distribution.location}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: 9 }}>
                                    <Users size={17} />
                                    {story.distribution?.actual_quantity || 0}
                                    {' '}penerima manfaat
                                </div>

                                <div style={{ display: 'flex', gap: 9 }}>
                                    <Wallet size={17} />
                                    {formatRupiah(story.distribution?.total_cost)}
                                </div>
                            </div>

                            <div style={{
                                borderTop: '1px solid #edf0eb',
                                paddingTop: 25,
                            }}>
                                <h2 style={{
                                    color: '#243b30',
                                    fontSize: 21,
                                    marginBottom: 16,
                                }}>
                                    Cerita Kegiatan
                                </h2>

                                <div style={{
                                    color: '#68776d',
                                    fontSize: 15,
                                    lineHeight: 2,
                                    whiteSpace: 'pre-line',
                                }}>
                                    {story.content}
                                </div>
                            </div>
                        </div>

                        {story.documents?.length > 0 && (
                            <div style={{ padding: '0 30px 30px' }}>
                                <h2 style={{
                                    color: '#243b30',
                                    fontSize: 21,
                                    marginBottom: 20,
                                }}>
                                    Dokumentasi Kegiatan
                                </h2>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
                                    gap: 18,
                                }}>
                                    {story.documents.map((document) => (
                                        <div key={document.id}>
                                            {document.file_type === 'photo' ? (
                                                <img
                                                    src={document.url}
                                                    alt={document.caption || story.title}
                                                    loading="lazy"
                                                    style={{
                                                        width: '100%',
                                                        height: 260,
                                                        objectFit: 'contain',
                                                        background: '#f5f7f3',
                                                        borderRadius: 14,
                                                        display: 'block',
                                                    }}
                                                />
                                            ) : (
                                                <div style={{
                                                    minHeight: 180,
                                                    background: '#f1f6f0',
                                                    borderRadius: 14,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 12,
                                                }}>
                                                    <Video size={38} color="#176b43" />

                                                    <a
                                                        href={document.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        style={{
                                                            color: '#176b43',
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        Lihat Video
                                                    </a>
                                                </div>
                                            )}

                                            {document.caption && (
                                                <p style={{
                                                    color: '#78837b',
                                                    fontSize: 13,
                                                    lineHeight: 1.6,
                                                    marginTop: 9,
                                                }}>
                                                    {document.caption}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </article>

                    <p style={{
                        textAlign: 'center',
                        color: '#849087',
                        fontSize: 12,
                        marginTop: 24,
                        lineHeight: 1.7,
                    }}>
                        Identitas dan wajah penerima manfaat akan dijaga
                        dan tidak dipublikasikan tanpa izin.
                    </p>
                </div>
            </main>
        </PublicLayout>
    );
}
