import React from 'react';
import { Head, router, Link } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import {
    HandHeart,
    Wallet,
    Users,
    ClipboardCheck,
    Search,
    Plus,
} from 'lucide-react';
import '../../../../css/superadmin-distributions.css';

const rupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value || 0);

const statusLabels = {
    planned: 'Direncanakan',
    ongoing: 'Berlangsung',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
};

export default function Index({ summary, distributions, filters }) {
    const search = (event) => {
        event.preventDefault();

        const form = new FormData(event.currentTarget);

        router.get(
            '/superadmin/penyaluran',
            {
                search: form.get('search'),
                status: form.get('status'),
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const cards = [
        {
            label: 'Total Kegiatan',
            value: summary.totalActivities,
            icon: HandHeart,
        },
        {
            label: 'Dana Disalurkan',
            value: rupiah(summary.totalDistributed),
            icon: Wallet,
        },
        {
            label: 'Penerima Manfaat',
            value: summary.totalRecipients,
            icon: Users,
        },
        {
            label: 'Laporan Menunggu',
            value: summary.pendingReports,
            icon: ClipboardCheck,
        },
    ];

    return (
        <SuperadminLayout title="Penyaluran Dana" activeMenu="distribution">
            <Head title="Penyaluran Dana" />

            <div className="distribution-page">
                <section className="distribution-intro">
                    <div>
                        <span className="distribution-eyebrow">
                            PENGELOLAAN PENYALURAN
                        </span>
                        <h2>Daftar Penyaluran Dana</h2>
                        <p>
                            Kelola rencana, pelaksanaan, dan laporan
                            penyaluran dana.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="distribution-add-button"
                        onClick={() =>
                            router.visit('/superadmin/penyaluran/tambah')
                        }
                    >
                        <Plus size={18} />
                        Tambah Penyaluran
                    </button>
                </section>

                <section className="distribution-summary">
                    {cards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <article className="distribution-summary-card" key={card.label}>
                                <div className="distribution-summary-top">
                                    <span>{card.label}</span>
                                    <Icon size={21} />
                                </div>
                                <strong>{card.value}</strong>
                            </article>
                        );
                    })}
                </section>

                <section className="distribution-table-card">
                    <form className="distribution-filter" onSubmit={search}>
                        <input
                            type="search"
                            name="search"
                            defaultValue={filters.search || ''}
                            placeholder="Cari kegiatan, program, atau lokasi..."
                            aria-label="Cari kegiatan, program, atau lokasi"
                        />

                        <select
                            name="status"
                            defaultValue={filters.status || ''}
                            aria-label="Filter status"
                        >
                            <option value="">Semua Status</option>
                            <option value="planned">Direncanakan</option>
                            <option value="ongoing">Berlangsung</option>
                            <option value="completed">Selesai</option>
                            <option value="cancelled">Dibatalkan</option>
                        </select>

                        <button type="submit">
                            <Search size={17} />
                            Cari
                        </button>
                    </form>

                    <div className="distribution-table-scroll">
                        <table className="distribution-table">
                            <thead>
                                <tr>
                                    <th>Kegiatan</th>
                                    <th>Program</th>
                                    <th>Lokasi</th>
                                    <th>Tanggal</th>
                                    <th className="align-center">Penerima</th>
                                    <th className="align-right">Total Biaya</th>
                                    <th>Status</th>
                                    <th className="align-center">Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {distributions.data.length > 0 ? (
                                    distributions.data.map((item) => (
                                        <tr key={item.id}>
                                            <td className="distribution-title-cell">
                                                {item.title}
                                            </td>
                                            <td className="distribution-program-cell">
                                                {item.campaign_title || '-'}
                                            </td>
                                            <td>{item.location || '-'}</td>
                                            <td className="nowrap">
                                                {item.distribution_date || '-'}
                                            </td>
                                            <td className="align-center nowrap">
                                                {item.actual_quantity || 0} / {item.planned_quantity || 0}
                                            </td>
                                            <td className="align-right nowrap">
                                                {rupiah(item.total_cost)}
                                            </td>
                                            <td>
                                                <span className={`distribution-status status-${item.status}`}>
                                                    {statusLabels[item.status] || item.status}
                                                </span>
                                            </td>
                                            <td className="align-center">
                                                <Link
                                                    href={`/superadmin/penyaluran/${item.id}`}
                                                    className="distribution-detail-link"
                                                >
                                                    Lihat Detail
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="distribution-empty">
                                            <HandHeart size={34} />
                                            <strong>Belum ada kegiatan penyaluran dana.</strong>
                                            <span>
                                                Data penyaluran akan muncul di sini setelah ditambahkan.
                                            </span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="distribution-pagination">
                        <span>
                            Menampilkan {distributions.from || 0}–{distributions.to || 0} dari {distributions.total} kegiatan
                        </span>

                        <div className="distribution-pagination-links">
                            {distributions.links.map((link, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() => link.url && router.visit(link.url)}
                                    className={link.active ? 'active' : ''}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </SuperadminLayout>
    );
}
