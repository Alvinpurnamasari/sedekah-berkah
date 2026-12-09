import React from 'react';
import { Head, Link } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import {
    BookOpen,
    Clock,
    CheckCircle2,
    Send,
    XCircle,
    Eye,
} from 'lucide-react';
import '../../../../css/superadmin-campaigns.css';

const statusLabels = {
    pending: 'Menunggu Review',
    approved: 'Disetujui',
    published: 'Dipublikasikan',
    rejected: 'Perlu Revisi',
};

export default function GoodnessStoriesIndex({
    stories,
    summary = {},
}) {
    const statusItems = [
        {
            label: 'Menunggu Review',
            value: summary.pending || 0,
            icon: Clock,
        },
        {
            label: 'Disetujui',
            value: summary.approved || 0,
            icon: CheckCircle2,
        },
        {
            label: 'Dipublikasikan',
            value: summary.published || 0,
            icon: Send,
        },
        {
            label: 'Perlu Revisi',
            value: summary.rejected || 0,
            icon: XCircle,
        },
    ];

    return (
        <SuperadminLayout
            title="Cerita Kebaikan"
            activeMenu="stories"
        >
            <Head title="Cerita Kebaikan - Sedekah Berkah" />

            <div className="sc-page">
                <section className="sc-intro">
                    <div>
                        <span className="sc-eyebrow">
                            PUBLIKASI CERITA
                        </span>
                        <h2>Manajemen Cerita Kebaikan</h2>
                        <p>
                            Tinjau cerita dari Admin, setujui cerita,
                            dan publikasikan ke halaman website.
                        </p>
                    </div>
                </section>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statusItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-gray-100 p-3">
                                        <Icon size={21} />
                                    </div>
                                    <div>
                                        <span className="block text-sm text-gray-500">
                                            {item.label}
                                        </span>
                                        <strong className="text-2xl text-gray-800">
                                            {item.value}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <section className="mt-6 rounded-xl border border-gray-200 bg-white">
                    <div className="flex items-center justify-between border-b border-gray-200 p-5">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800">
                                Daftar Cerita Kebaikan
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Cerita yang dikirim oleh Admin wilayah.
                            </p>
                        </div>
                        <BookOpen size={22} />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">No.</th>
                                    <th className="px-5 py-4">Judul Cerita</th>
                                    <th className="px-5 py-4">Wilayah</th>
                                    <th className="px-5 py-4">Dikirim Oleh</th>
                                    <th className="px-5 py-4">Tanggal</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-center">Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {stories?.data?.length > 0 ? (
                                    stories.data.map((story, index) => (
                                        <tr
                                            key={story.id}
                                            className="border-t border-gray-100"
                                        >
                                            <td className="px-5 py-4">
                                                {(stories.current_page - 1) *
                                                    stories.per_page +
                                                    index + 1}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-gray-800">
                                                {story.title}
                                            </td>

                                            <td className="px-5 py-4">
                                                {story.distribution?.region?.name || '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                {story.creator?.name || '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                {story.created_at
                                                    ? new Date(story.created_at).toLocaleDateString('id-ID')
                                                    : '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                                    {statusLabels[story.status] || story.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <Link
                                                    href={`/superadmin/cerita-kebaikan/${story.id}`}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
                                                >
                                                    <Eye size={16} />
                                                    Lihat Detail
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="px-5 py-12 text-center text-gray-500"
                                        >
                                            <BookOpen
                                                size={30}
                                                className="mx-auto mb-3"
                                            />
                                            Belum ada cerita kebaikan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </SuperadminLayout>
    );
}
