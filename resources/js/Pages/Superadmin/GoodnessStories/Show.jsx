import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import {
    ArrowLeft,
    BookOpen,
    MapPin,
    User,
    CalendarDays,
    FileImage,
    Video,
    CheckCircle2,
    Send,
    XCircle,
    Clock,
} from 'lucide-react';

const statusConfig = {
    pending: {
        label: 'Menunggu Review',
        className: 'bg-amber-100 text-amber-700',
    },
    approved: {
        label: 'Disetujui',
        className: 'bg-blue-100 text-blue-700',
    },
    published: {
        label: 'Dipublikasikan',
        className: 'bg-green-100 text-green-700',
    },
    rejected: {
        label: 'Perlu Revisi',
        className: 'bg-red-100 text-red-700',
    },
};

export default function GoodnessStoriesShow({ story }) {
    const [showRejectForm, setShowRejectForm] = useState(false);

    const rejectForm = useForm({
        revision_note: '',
    });

    const status = statusConfig[story.status] || {
        label: story.status,
        className: 'bg-gray-100 text-gray-700',
    };

    function approveStory() {
        if (!window.confirm('Apakah Anda yakin ingin menyetujui cerita ini?')) {
            return;
        }

        router.post(
            `/superadmin/cerita-kebaikan/${story.id}/setujui`
        );
    }

    function rejectStory(e) {
        e.preventDefault();

        rejectForm.post(
            `/superadmin/cerita-kebaikan/${story.id}/tolak`,
            {
                onSuccess: () => setShowRejectForm(false),
            }
        );
    }

    function publishStory() {
        if (!window.confirm('Publikasikan cerita ini ke website?')) {
            return;
        }

        router.post(
            `/superadmin/cerita-kebaikan/${story.id}/publikasikan`
        );
    }

    return (
        <SuperadminLayout
            title="Detail Cerita Kebaikan"
            activeMenu="stories"
        >
            <Head title="Detail Cerita Kebaikan - Sedekah Berkah" />

            <div className="mx-auto max-w-6xl space-y-6">

                <button
                    type="button"
                    onClick={() => router.visit('/superadmin/cerita-kebaikan')}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    <ArrowLeft size={17} />
                    Kembali ke Daftar Cerita
                </button>

                {/* Informasi utama */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-emerald-700">
                                <BookOpen size={17} />
                                Cerita Kebaikan
                            </div>

                            <h2 className="text-2xl font-bold text-gray-800">
                                {story.title}
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Detail cerita yang dikirim oleh Admin wilayah.
                            </p>
                        </div>

                        <span className={`rounded-full px-4 py-2 text-sm font-semibold ${status.className}`}>
                            {status.label}
                        </span>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 md:grid-cols-3">
                        <div className="flex items-start gap-3">
                            <MapPin className="mt-1 text-emerald-600" size={19} />
                            <div>
                                <p className="text-xs text-gray-500">Wilayah</p>
                                <p className="font-semibold text-gray-800">
                                    {story.distribution?.region?.name || '-'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <User className="mt-1 text-emerald-600" size={19} />
                            <div>
                                <p className="text-xs text-gray-500">Dikirim oleh</p>
                                <p className="font-semibold text-gray-800">
                                    {story.creator?.name || '-'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <CalendarDays className="mt-1 text-emerald-600" size={19} />
                            <div>
                                <p className="text-xs text-gray-500">Tanggal dikirim</p>
                                <p className="font-semibold text-gray-800">
                                    {story.created_at
                                        ? new Date(story.created_at).toLocaleDateString('id-ID', {
                                            day: '2-digit',
                                            month: 'long',
                                            year: 'numeric',
                                        })
                                        : '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Isi cerita */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-lg font-bold text-gray-800">
                        Isi Cerita
                    </h3>

                    <div className="whitespace-pre-line leading-8 text-gray-700">
                        {story.content}
                    </div>
                </section>

                {/* Dokumentasi */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-lg font-bold text-gray-800">
                        Dokumentasi Cerita
                    </h3>

                    {story.documents?.length > 0 ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {story.documents.map((document) => {
                                const fileUrl = `/superadmin/cerita-kebaikan/dokumentasi/${document.id}`;

                                return (
                                    <div
                                        key={document.id}
                                        className="overflow-hidden rounded-xl border border-gray-200"
                                    >
                                        {document.file_type === 'video' ? (
                                            <video
                                                controls
                                                preload="metadata"
                                                className="w-full bg-black"
                                            >
                                                <source src={fileUrl} />
                                                Browser tidak mendukung pemutar video.
                                            </video>
                                        ) : (
                                            <a
                                                href={fileUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <img
                                                    src={fileUrl}
                                                    alt={document.caption || 'Dokumentasi cerita'}
                                                    className="h-64 w-full object-cover"
                                                />
                                            </a>
                                        )}

                                        <div className="p-4">
                                            <p className="font-semibold text-gray-800">
                                                {document.file_type === 'video'
                                                    ? 'Dokumentasi Video'
                                                    : 'Dokumentasi Foto'}
                                            </p>

                                            {document.caption && (
                                                <p className="mt-1 text-sm text-gray-500">
                                                    {document.caption}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">
                            Belum ada dokumentasi cerita.
                        </p>
                    )}
                </section>


                {/* Catatan revisi */}
                {story.revision_note && (
                    <section className="rounded-xl border border-red-200 bg-red-50 p-6">
                        <h3 className="font-bold text-red-800">
                            Catatan Revisi
                        </h3>
                        <p className="mt-2 whitespace-pre-line text-sm leading-7 text-red-700">
                            {story.revision_note}
                        </p>
                    </section>
                )}

                {/* Informasi review */}
                {story.reviewer && (
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="mb-3 font-bold text-gray-800">
                            Informasi Review
                        </h3>

                        <p className="text-sm text-gray-600">
                            Ditinjau oleh: <strong>{story.reviewer.name}</strong>
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                            Waktu review: {' '}
                            {story.reviewed_at
                                ? new Date(story.reviewed_at).toLocaleString('id-ID')
                                : '-'}
                        </p>
                    </section>
                )}

                {/* Aksi Superadmin */}
                {story.status === 'pending' && (
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="mb-4 font-bold text-gray-800">
                            Keputusan Review
                        </h3>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={approveStory}
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                            >
                                <CheckCircle2 size={18} />
                                Setujui Cerita
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowRejectForm(!showRejectForm)}
                                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
                            >
                                <XCircle size={18} />
                                Minta Revisi
                            </button>
                        </div>

                        {showRejectForm && (
                            <form onSubmit={rejectStory} className="mt-5 space-y-3">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Catatan Revisi
                                </label>

                                <textarea
                                    value={rejectForm.data.revision_note}
                                    onChange={(e) => rejectForm.setData('revision_note', e.target.value)}
                                    rows={4}
                                    required
                                    minLength={5}
                                    maxLength={2000}
                                    placeholder="Tuliskan bagian cerita yang perlu diperbaiki..."
                                    className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-emerald-500 focus:outline-none"
                                />

                                {rejectForm.errors.revision_note && (
                                    <p className="text-sm text-red-600">
                                        {rejectForm.errors.revision_note}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={rejectForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    <Send size={17} />
                                    Kirim Catatan Revisi
                                </button>
                            </form>
                        )}
                    </section>
                )}

                {story.status === 'approved' && (
                    <section className="rounded-xl border border-blue-200 bg-blue-50 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h3 className="font-bold text-blue-900">
                                    Cerita Siap Dipublikasikan
                                </h3>
                                <p className="mt-1 text-sm text-blue-700">
                                    Cerita sudah disetujui dan belum tampil di website publik.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={publishStory}
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                <Send size={18} />
                                Publikasikan Cerita
                            </button>
                        </div>
                    </section>
                )}

                {story.status === 'published' && (
                    <section className="rounded-xl border border-green-200 bg-green-50 p-5">
                        <div className="flex items-center gap-3 text-green-800">
                            <CheckCircle2 size={22} />
                            <div>
                                <p className="font-bold">Cerita sudah dipublikasikan</p>
                                <p className="mt-1 text-sm">
                                    {story.published_at
                                        ? new Date(story.published_at).toLocaleString('id-ID')
                                        : '-'}
                                </p>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </SuperadminLayout>
    );
}
