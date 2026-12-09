
import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Components/AdminLayout';
import {
    BookOpen,
    CalendarDays,
    MapPin,
    Image as ImageIcon,
    Pencil,
    Trash2,
    Send,
    Plus,
    AlertCircle,
} from 'lucide-react';
import '../../../../css/admin.css';

const storyStatus = {
    draft: {
        label: 'Draft',
        className: 'draft',
    },
    pending: {
        label: 'Menunggu pemeriksaan',
        className: 'pending',
    },
    approved: {
        label: 'Disetujui',
        className: 'approved',
    },
    published: {
        label: 'Telah diterbitkan',
        className: 'approved',
    },
    rejected: {
        label: 'Perlu revisi',
        className: 'revision',
    },
};

const formatDate = (value) => {
    if (!value) return '-';

    return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};

export default function Index({ stories }) {
    const rows = stories?.data || [];

    function deleteStory(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus cerita ini?')) {
            return;
        }

        router.delete(`/admin/cerita-kebaikan/${id}`);
    }

    return (
        <AdminLayout
            title="Cerita Kebaikan"
            activeMenu="stories"
        >
            <Head title="Cerita Kebaikan - Admin" />

            <div className="ad-content">
                <section className="ad-welcome">
                    <div>
                        <span className="ad-eyebrow">
                            DOKUMENTASI DAN INSPIRASI
                        </span>

                        <h2>Cerita Kebaikan</h2>

                        <p>
                            Bagikan kisah di balik kegiatan penyaluran bantuan
                            melalui tulisan, foto, dan video.
                        </p>
                    </div>

                    <div className="ad-welcome-icon">
                        <BookOpen size={38} />
                    </div>
                </section>

                <section className="ad-section">
                    <div className="ad-section-heading">
                        <div>
                            <h3>Daftar cerita</h3>
                            <p>
                                Kelola cerita kebaikan dan pantau proses
                                pemeriksaan oleh Superadmin.
                            </p>
                        </div>

                        <Link
                            href="/admin/cerita-kebaikan/tambah"
                            className="ad-primary-button"
                        >
                            <Plus size={17} />
                            Tambah Cerita
                        </Link>
                    </div>

                    <div className="ad-panel">
                        <div className="ad-distribution-list">
                            {rows.length === 0 ? (
                                <div className="ad-empty">
                                    <BookOpen size={34} />

                                    <strong>
                                        Belum ada cerita kebaikan
                                    </strong>

                                    <span>
                                        Mulai buat cerita dari kegiatan
                                        penyaluran yang sudah disetujui
                                        laporannya.
                                    </span>

                                    <Link
                                        href="/admin/cerita-kebaikan/tambah"
                                        className="ad-primary-button"
                                    >
                                        <Plus size={17} />
                                        Buat Cerita
                                    </Link>
                                </div>
                            ) : (
                                rows.map((item) => {
                                    const status =
                                        storyStatus[item.status] ||
                                        storyStatus.draft;

                                    const canEdit = [
                                        'draft',
                                        'rejected',
                                    ].includes(item.status);

                                    return (
                                        <article
                                            className="ad-distribution-card"
                                            key={item.id}
                                        >
                                            <div className="ad-distribution-card-top">
                                                <div>
                                                    <span className="ad-eyebrow">
                                                        CERITA KEBAIKAN
                                                    </span>

                                                    <h3>{item.title}</h3>
                                                </div>

                                                <span
                                                    className={`ad-status ${status.className}`}
                                                >
                                                    {status.label}
                                                </span>
                                            </div>

                                            <div className="ad-distribution-meta">
                                                <span>
                                                    <BookOpen size={16} />
                                                    {item.distribution?.title ||
                                                        'Penyaluran tidak tersedia'}
                                                </span>

                                                <span>
                                                    <MapPin size={16} />
                                                    {item.distribution?.location ||
                                                        '-'}
                                                </span>

                                                <span>
                                                    <CalendarDays size={16} />
                                                    {formatDate(
                                                        item.distribution?.distribution_date
                                                    )}
                                                </span>

                                                <span>
                                                    <ImageIcon size={16} />
                                                    {item.documents_count || 0}{' '}
                                                    media
                                                </span>
                                            </div>

                                            <p>
                                                {item.content?.length > 220
                                                    ? `${item.content.substring(0, 220)}...`
                                                    : item.content}
                                            </p>

                                            {item.revision_note && (
                                                <div className="ad-notice">
                                                    <AlertCircle size={18} />
                                                    <div>
                                                        <strong>
                                                            Catatan revisi
                                                        </strong>
                                                        <p>
                                                            {item.revision_note}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="ad-distribution-card-bottom">
                                                <span className="ad-eyebrow">
                                                    Dibuat:{' '}
                                                    {formatDate(item.created_at)}
                                                </span>

                                                <div className="ad-card-actions">
                                                    {canEdit && (
                                                        <>
                                                            <Link
                                                                href={`/admin/cerita-kebaikan/${item.id}/edit`}
                                                                className="ad-detail-link"
                                                            >
                                                                <Pencil size={16} />
                                                                Edit
                                                            </Link>

                                                            <button
                                                                type="button"
                                                                className="ad-detail-link"
                                                                onClick={() =>
                                                                    deleteStory(item.id)
                                                                }
                                                            >
                                                                <Trash2 size={16} />
                                                                Hapus
                                                            </button>
                                                        </>
                                                    )}

                                                    {item.status === 'pending' && (
                                                        <span className="ad-detail-link">
                                                            <Send size={16} />
                                                            Menunggu Superadmin
                                                        </span>
                                                    )}

                                                    {item.status === 'approved' && (
                                                        <span className="ad-detail-link">
                                                            <BookOpen size={16} />
                                                            Menunggu publikasi Superadmin
                                                        </span>
                                                    )}

                                                    {item.status === 'published' && (
                                                        <span className="ad-detail-link">
                                                            <BookOpen size={16} />
                                                            Sudah dipublikasikan
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })
                            )}
                        </div>

                        {stories?.links && (
                            <div className="ad-pagination">
                                {stories.links.map((link, index) => (
                                    <button
                                        key={index}
                                        disabled={!link.url}
                                        className={link.active ? 'active' : ''}
                                        onClick={() =>
                                            link.url && router.visit(link.url)
                                        }
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                <section className="ad-notice">
                    <AlertCircle size={21} />

                    <div>
                        <strong>Alur publikasi cerita</strong>
                        <p>
                            Admin membuat cerita dan mengajukannya kepada
                            Superadmin. Cerita yang disetujui dan diterbitkan
                            akan tampil pada halaman publik Cerita Kebaikan.
                        </p>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}

