import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    HeartHandshake,
    BookOpen,
    Camera,
    ShieldCheck,
    ArrowRight,
} from 'lucide-react';
import PublicLayout from '../../Components/PublicLayout';


export default function Stories() {
    return (
        <PublicLayout>
            <Head title="Cerita Kebaikan - Sedekah Berkah" />

            <main style={{ background: '#faf7ee', minHeight: '75vh' }}>
                <section
                    style={{
                        padding: '80px 0 90px',
                    }}
                >
                    <div
                        className="sb-container"
                        style={{
                            maxWidth: 1100,
                            margin: '0 auto',
                        }}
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

                        <div
                            style={{
                                maxWidth: 760,
                                marginBottom: 42,
                            }}
                        >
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
                                harapan untuk sesama. Halaman ini akan menjadi
                                tempat berbagi cerita kegiatan dan dokumentasi
                                penyaluran Sedekah Berkah.
                            </p>
                        </div>

                        <div
                            style={{
                                background: '#ffffff',
                                border: '1px solid #e9eee8',
                                borderRadius: 26,
                                padding: '55px 24px',
                                textAlign: 'center',
                                boxShadow: '0 12px 35px rgba(24, 64, 42, 0.05)',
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
                                dipublikasikan. Kami akan membagikan cerita
                                setelah kegiatan penyaluran dan dokumentasinya
                                tersedia.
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
