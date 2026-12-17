
import React from 'react';
import SuperadminLayout from '../../Components/SuperadminLayout';
import {
    Wallet,
    HandHeart,
    Receipt,
    Users,
    ClipboardList,
    History,
    ArrowUpRight,
    ShieldCheck,
} from 'lucide-react';

const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(angka || 0);
};
const activityLabels = {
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

const getActivityLabel = (action) => {
    if (!action) return 'Aktivitas lainnya';

    const normalized = String(action)
        .toLowerCase()
        .replace(/[._-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    return activityLabels[normalized] ||
        normalized.replace(/\b\w/g, (letter) => letter.toUpperCase());
};
export default function Dashboard({
    stats = {},
    latestActivities = [],
}) {
    const statistics = [
        ['Total dana masuk', formatRupiah(stats.totalDanaMasuk), Wallet, 'sa-green'],
        ['Dana disalurkan', formatRupiah(stats.danaDisalurkan), HandHeart, 'sa-blue'],
        ['Dana belum disalurkan', formatRupiah(stats.danaBelumDisalurkan), Receipt, 'sa-orange'],
        ['Total donatur', (stats.totalDonatur || 0).toLocaleString('id-ID'), Users, 'sa-purple'],
        ['Transaksi berhasil', (stats.transaksiBerhasil || 0).toLocaleString('id-ID'), ClipboardList, 'sa-teal'],
        ['Menunggu persetujuan', (stats.menungguPersetujuan || 0).toLocaleString('id-ID'), History, 'sa-red'],
    ];

    const quickLinks = [
        {
            label: 'Manajemen Pengguna',
            url: '/superadmin/pengguna',
            icon: Users,
        },
        {
            label: 'Manajemen Program',
            url: '/superadmin/program',
            icon: Receipt,
        },
        {
            label: 'Manajemen Keuangan',
            url: '/superadmin/keuangan',
            icon: Wallet,
        },
        {
            label: 'Laporan & Transparansi',
            url: '/superadmin/laporan',
            icon: ClipboardList,
        },
    ];

    return (
        <SuperadminLayout
            title="Dashboard"
            activeMenu="dashboard"
        >
            <section className="sa-welcome">
                <div>
                    <span className="sa-eyebrow">
                        PUSAT KENDALI SISTEM
                    </span>

                    <h2>Selamat datang, Superadmin!</h2>

                    <p>
                        Pantau dan kendalikan seluruh aktivitas
                        Sedekah Berkah dari satu tempat.
                    </p>
                </div>

                <div className="sa-welcome-icon">
                    <ShieldCheck size={43} />
                </div>
            </section>

            <div className="sa-section-heading">
                <div>
                    <h2>Ringkasan sistem</h2>
                    <p>
                        Statistik aktivitas Sedekah Berkah dari database.
                    </p>
                </div>
            </div>

            <section className="sa-stat-grid">
                {statistics.map(([label, value, Icon, color]) => (
                    <article className="sa-stat-card" key={label}>
                        <div className={`sa-stat-icon ${color}`}>
                            <Icon size={21} />
                        </div>

                        <p>{label}</p>
                        <h3>{value}</h3>
                        <small>Data dari database</small>
                    </article>
                ))}
            </section>

            <section className="sa-bottom-grid">
                {/* Aktivitas terbaru */}
                <div className="sa-panel">
    <div className="sa-panel-heading">
        <div>
            <h3>Aktivitas terbaru</h3>
            <p>Riwayat aktivitas sistem</p>
        </div>

        <History size={20} />
    </div>

    {latestActivities.length > 0 ? (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                marginTop: '20px',
            }}
        >
            {latestActivities.map((activity) => (
                <div
                    key={activity.id}
                    style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        paddingBottom: '14px',
                        borderBottom: '1px solid #edf1ee',
                    }}
                >
                    <div
                        style={{
                            width: '36px',
                            height: '36px',
                            minWidth: '36px',
                            borderRadius: '10px',
                            background: '#eaf7f0',
                            color: '#16804a',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <History size={18} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                        <strong
                            style={{
                                display: 'block',
                                fontSize: '13px',
                                color: '#183b2d',
                            }}
                        >
                            {getActivityLabel(activity.action)}
                        </strong>

                        <span
                            style={{
                                display: 'block',
                                fontSize: '12px',
                                color: '#64756c',
                                marginTop: '4px',
                            }}
                        >
                            Oleh: {activity.user_name || 'Pengguna tidak diketahui'}
                        </span>

                        <span
                            style={{
                                display: 'block',
                                fontSize: '11px',
                                color: '#89958e',
                                marginTop: '4px',
                            }}
                        >
                            {activity.created_at}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    ) : (
        <div className="sa-empty">
            <ClipboardList size={30} />
            <strong>Belum ada aktivitas</strong>
            <span>Aktivitas sistem akan tampil di sini.</span>
        </div>
    )}
</div>

                {/* Akses cepat */}
                <div className="sa-panel">
                    <div className="sa-panel-heading">
                        <div>
                            <h3>Akses cepat</h3>
                            <p>Menu pengelolaan utama</p>
                        </div>

                        <ArrowUpRight size={20} />
                    </div>

                    <div
                        className="sa-quick-links"
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                            marginTop: '18px',
                        }}
                    >
                        {quickLinks.map((item) => {
                            const Icon = item.icon;

                            return (
                                <a
                                    key={item.url}
                                    href={item.url}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: '12px',
                                        width: '100%',
                                        padding: '13px 15px',
                                        border: '1px solid #e5eee9',
                                        borderRadius: '10px',
                                        background: '#f8fbf9',
                                        color: '#164b39',
                                        textDecoration: 'none',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = '#eaf7f0';
                                        e.currentTarget.style.borderColor = '#b7dfc9';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = '#f8fbf9';
                                        e.currentTarget.style.borderColor = '#e5eee9';
                                    }}
                                >
                                    <span
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            fontWeight: 500,
                                        }}
                                    >
                                        <Icon size={19} />
                                        {item.label}
                                    </span>

                                    <ArrowUpRight
                                        size={17}
                                        style={{ flexShrink: 0 }}
                                    />
                                </a>
                            );
                        })}
                    </div>
                </div>
            </section>
        </SuperadminLayout>
    );
}
