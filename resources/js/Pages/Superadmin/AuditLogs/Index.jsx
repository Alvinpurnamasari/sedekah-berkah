
import React from 'react';
import { Head, router } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import { Search, ClipboardList, RefreshCw } from 'lucide-react';

export default function Index({ logs, actions, filters }) {
    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    
    const actionLabels = {
        // Donasi
        'donation manual transfer rejected': 'Bukti transfer donasi ditolak',
        'donation manual transfer verified': 'Pembayaran donasi diverifikasi',
        'donation created': 'Donasi baru diterima',
        'donation proof submitted': 'Bukti donasi dikirim',
    
        // Program
        'campaign created': 'Program donasi dibuat',
        'campaign updated': 'Program donasi diperbarui',
        'campaign deleted': 'Program donasi dihapus',
    
        // Pengguna
        'user created': 'Pengguna baru ditambahkan',
        'user updated': 'Data pengguna diperbarui',
        'user status changed': 'Status pengguna diubah',
        'user password reset': 'Kata sandi pengguna diatur ulang',
        'user deleted': 'Pengguna dihapus',
        
        // Penyaluran
        'distribution created': 'Penyaluran dana dibuat',
        'distribution updated': 'Rencana penyaluran diperbarui',
        'distribution realization updated': 'Realisasi penyaluran diperbarui',
        'distribution document uploaded': 'Dokumentasi penyaluran diunggah',
        'distribution document deleted': 'Dokumentasi penyaluran dihapus',
        'distribution document published': 'Dokumentasi penyaluran dipublikasikan',
        'distribution published': 'Penyaluran dana dipublikasikan',
        'distribution report submitted': 'Laporan penyaluran diajukan',
        'distribution report approved': 'Laporan penyaluran disetujui',
        'distribution report revision requested': 'Laporan penyaluran diminta untuk diperbaiki',
        'distribution budget approved': 'Anggaran penyaluran disetujui',
        'distribution budget rejected': 'Anggaran penyaluran ditolak',
    
        // Pengeluaran
        'expense approved': 'Pengajuan pengeluaran disetujui',
        'expense rejected': 'Pengajuan pengeluaran ditolak',
        'expense paid': 'Pembayaran pengeluaran berhasil dicatat',
            
        // Pengaturan
        'system settings updated': 'Pengaturan sistem diperbarui',
       
        // Program Donasi
        'campaign submitted for approval': 'Program donasi diajukan untuk persetujuan',
        'campaign approved': 'Program donasi disetujui',
        'campaign rejected': 'Program donasi ditolak',

        // Target Penerima Manfaat
        'beneficiary target created': 'Target penerima manfaat ditambahkan',
        'beneficiary target updated': 'Target penerima manfaat diperbarui',
        'beneficiary target status changed': 'Status target penerima manfaat diubah',
        'beneficiary target deleted': 'Target penerima manfaat dihapus',

        // Rekening Donasi
        'donation account created': 'Rekening donasi ditambahkan',
        'donation account updated': 'Rekening donasi diperbarui',
        'donation account activated': 'Rekening donasi diaktifkan',
        'donation account deactivated': 'Rekening donasi dinonaktifkan',
        'donation account deleted': 'Rekening donasi dihapus',

        // Anggaran Penyaluran
        'distribution budget submitted': 'Anggaran penyaluran diajukan',
        'distribution created by admin': 'Penyaluran dana dibuat oleh admin',

        // Cerita Kebaikan
        'goodness story published': 'Cerita kebaikan dipublikasikan',
        'goodness story approved': 'Cerita kebaikan disetujui',

        // Transaksi
        'transaction status simulated': 'Status transaksi disimulasikan',

        
    };
    
    const formatAction = (action) => {
        if (!action) return '-';
    
        const normalized = String(action)
            .toLowerCase()
            .replace(/[._-]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    
        return actionLabels[normalized] ||
            normalized.replace(/\b\w/g, (letter) => letter.toUpperCase());
    };
    const handleFilter = (key, value) => {
        router.get('/superadmin/audit-log', {
            ...filters,
            [key]: value,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const formatValue = (value) => {
        if (value === null || value === undefined) {
            return '-';
        }

        if (typeof value === 'boolean') {
            return value ? 'Ya' : 'Tidak';
        }

        if (Array.isArray(value)) {
            return value.map((item) => formatValue(item)).join(', ');
        }

        if (typeof value === 'object') {
            return Object.entries(value)
                .map(([key, item]) => {
                    return `${key}: ${formatValue(item)}`;
                })
                .join(', ');
        }

        return String(value);
    };

   

    const formatKey = (key) => {
        const labels = {
            name: 'Nama',
            email: 'Email',
            phone: 'Telepon',
            role: 'Peran',
            status: 'Status',
            before: 'Sebelumnya',
            after: 'Sesudahnya',
            message: 'Keterangan',
            password: 'Password',
    
            title: 'Nama kegiatan',
            campaign: 'Program',
            location: 'Lokasi',
            actual_quantity: 'Jumlah penerima aktual',
            planned_quantity: 'Target penerima',
            total_cost: 'Total biaya',
            caption: 'Keterangan foto',
            document_date: 'Tanggal dokumentasi',
            document_count: 'Jumlah dokumentasi',
            document_id: 'ID dokumentasi',
            previous_status: 'Status sebelumnya',
            new_status: 'Status baru',
            revision_note: 'Catatan revisi',
        };
    
        return labels[key] || key.replaceAll('_', ' ');
    };
    

    const getMetadata = (metadata) => {
        if (!metadata) return '-';

        if (typeof metadata === 'string') {
            try {
                metadata = JSON.parse(metadata);
            } catch {
                return metadata;
            }
        }

        if (typeof metadata !== 'object' || Array.isArray(metadata)) {
            return formatValue(metadata);
        }

        return Object.entries(metadata)
        .filter(([key]) => {
            const hiddenKeys = [
                'password',
                'password_confirmation',
                'file_path',
                'actor',
            ];
        
            return !hiddenKeys.includes(key.toLowerCase());
        })
        .map(([key, value]) => {
            if (
                ['status', 'previous_status', 'new_status'].includes(key) &&
                typeof value === 'string'
            ) {
                const statusLabels = {
                    approved: 'Disetujui',
                    pending: 'Menunggu pemeriksaan',
                    revision: 'Perlu perbaikan',
                    draft: 'Draf',
                    planned: 'Direncanakan',
                    ongoing: 'Sedang berlangsung',
                    completed: 'Selesai',
                };
        
                value = statusLabels[value] || value;
            }
        
            return `${formatKey(key)}: ${formatValue(value)}`;
        })
            .join(' | ');
    };

    return (
        <SuperadminLayout title="Audit Log" activeMenu="audit">
            <Head title="Audit Log" />

            <div className="sa-audit-page">
            <div className="sa-audit-header">
                <div>
                    <span className="sa-eyebrow">
                        PENGAWASAN SISTEM
                    </span>

                    <h1>Audit Log</h1>

                    <p>
                        Riwayat aktivitas dan perubahan dalam sistem
                        Sedekah Berkah.
                    </p>
                </div>
            </div>

                <div className="sa-audit-filters">
                    <div className="sa-audit-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Cari pengguna atau aktivitas..."
                            value={filters.search || ''}
                            onChange={(e) =>
                                handleFilter('search', e.target.value)
                            }
                        />
                    </div>

                    <select
                        value={filters.action || ''}
                        onChange={(e) =>
                            handleFilter('action', e.target.value)
                        }
                    >
                        <option value="">Semua aktivitas</option>

                        {actions.map((action) => (
                            <option key={action} value={action}>
                                {formatAction(action)}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={() => router.get('/superadmin/audit-log')}
                    >
                        <RefreshCw size={16} />
                        Reset
                    </button>
                </div>

                <div className="sa-audit-card">
                    <div className="sa-audit-card-title">
                        <ClipboardList size={20} />
                        <h2>Riwayat Aktivitas</h2>
                        <span>{logs.total} aktivitas</span>
                    </div>

                    <div className="sa-audit-table-wrap">
                        <table className="sa-audit-table">
                            <thead>
                                <tr>
                                    <th>Waktu</th>
                                    <th>Pengguna</th>
                                    <th>Aktivitas</th>
                                    <th>Objek</th>
                                    <th>Detail</th>
                                    <th>Alamat IP</th>
                                </tr>
                            </thead>

                            <tbody>
                                {logs.data.length > 0 ? (
                                    logs.data.map((item) => (
                                        <tr key={item.id}>
                                            <td>
                                                {formatDate(item.created_at)}
                                            </td>

                                            <td>
                                                {item.user_name ||
                                                    'Pengguna tidak tersedia'}
                                            </td>

                                            <td>
                                                <span className="sa-audit-action">
                                                    {formatAction(item.action)}
                                                </span>
                                            </td>

                                            <td>
                                                {{
                                                    distribution: 'Penyaluran Dana',
                                                    user: 'Pengguna',
                                                    donation: 'Donasi',
                                                    campaign: 'Program Donasi',
                                                    expense: 'Pengeluaran',
                                                }[item.entity_type] || item.entity_type || '-'}
                                            </td>

                                            <td className="sa-audit-detail">
                                                {getMetadata(item.metadata)}
                                            </td>

                                            <td>
                                                {item.ip_address || '-'}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="sa-audit-empty"
                                        >
                                            Belum ada aktivitas yang tercatat.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="sa-audit-pagination">
                        <span>
                            Menampilkan {logs.from || 0}–{logs.to || 0}
                            {' '}dari {logs.total}
                        </span>

                        <div>
                            {logs.links.map((link, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    disabled={!link.url}
                                    className={link.active ? 'active' : ''}
                                    onClick={() =>
                                        link.url && router.visit(link.url)
                                    }
                                >
                                    <span
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </SuperadminLayout>
    );
}
