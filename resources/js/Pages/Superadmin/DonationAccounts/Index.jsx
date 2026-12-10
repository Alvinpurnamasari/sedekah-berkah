
import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import {
    Landmark, Search, Plus, Pencil, Trash2,
    ChevronLeft, ChevronRight, Power, CreditCard,
    Smartphone, QrCode
} from 'lucide-react';
import '../../../../css/superadmin-campaigns.css';

const methodLabels = {
    bank_transfer: 'Transfer Bank',
    qris: 'QRIS',
    ewallet: 'E-Wallet',
};

export default function DonationAccountIndex({ accounts, filters = {} }) {
    const { flash = {} } = usePage().props;

    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [paymentMethod, setPaymentMethod] = useState(filters.payment_method || '');

    function applyFilters(e) {
        e.preventDefault();

        router.get('/superadmin/rekening-donasi', {
            search,
            status,
            payment_method: paymentMethod,
        }, {
            preserveState: true,
            replace: true,
        });
    }

    function deleteAccount(account) {
        const name = account.provider_name || account.bank_name || 'tujuan pembayaran';

        if (!window.confirm(`Yakin ingin menghapus ${name}?`)) return;

        router.delete(`/superadmin/rekening-donasi/${account.id}`);
    }

    function toggleStatus(account) {
        const name = account.provider_name || account.bank_name || 'tujuan pembayaran';
        const action = account.is_active ? 'menonaktifkan' : 'mengaktifkan';

        if (!window.confirm(`Yakin ingin ${action} ${name}?`)) return;

        router.patch(`/superadmin/rekening-donasi/${account.id}/status`);
    }

    function getAccountName(account) {
        if (account.payment_method === 'bank_transfer') return account.bank_name;
        return account.provider_name || methodLabels[account.payment_method];
    }

    function getAccountNumber(account) {
        return account.account_number || '-';
    }

    function getMethodIcon(method) {
        if (method === 'qris') return <QrCode size={18} />;
        if (method === 'ewallet') return <Smartphone size={18} />;
        return <Landmark size={18} />;
    }

    return (
        <SuperadminLayout title="Tujuan Pembayaran" activeMenu="donation-accounts">
            <Head title="Tujuan Pembayaran - Sedekah Berkah" />

            {(flash.success || flash.error) && (
                <div
                    role="alert"
                    style={{
                        padding: '14px 18px',
                        marginBottom: 20,
                        borderRadius: 10,
                        background: flash.error ? '#fef2f2' : '#ecfdf5',
                        color: flash.error ? '#b91c1c' : '#047857',
                        border: `1px solid ${flash.error ? '#fecaca' : '#a7f3d0'}`,
                        fontSize: 14,
                        fontWeight: 500,
                    }}
                >
                    {flash.error || flash.success}
                </div>
            )}

            <div className="sc-page">
                <section className="sc-intro">
                    <div>
                        <span className="sc-eyebrow">PENGELOLAAN KEUANGAN</span>
                        <h2>Tujuan Pembayaran</h2>
                        <p>
                            Kelola rekening bank, QRIS, dan akun E-Wallet
                            yang digunakan untuk menerima donasi.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="sc-primary"
                        onClick={() => router.visit('/superadmin/rekening-donasi/tambah')}
                    >
                        <Plus size={18} />
                        Tambah Tujuan
                    </button>
                </section>

                <section className="sc-summary">
                    <div className="sc-summary-icon">
                        <CreditCard size={23} />
                    </div>
                    <div>
                        <small>Total tujuan pembayaran ditemukan</small>
                        <h3>{Number(accounts.total || 0).toLocaleString('id-ID')}</h3>
                    </div>
                </section>

                <section className="sc-panel">
                    <form className="sc-filters" onSubmit={applyFilters}>
                        <div className="sc-search">
                            <Search size={18} />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Cari bank, provider, nomor akun..."
                            />
                        </div>

                        <select
                            value={paymentMethod}
                            onChange={e => setPaymentMethod(e.target.value)}
                        >
                            <option value="">Semua metode</option>
                            <option value="bank_transfer">Transfer Bank</option>
                            <option value="qris">QRIS</option>
                            <option value="ewallet">E-Wallet</option>
                        </select>

                        <select
                            value={status}
                            onChange={e => setStatus(e.target.value)}
                        >
                            <option value="">Semua status</option>
                            <option value="active">Aktif</option>
                            <option value="inactive">Nonaktif</option>
                        </select>

                        <button type="submit" className="sc-filter-button">
                            Cari
                        </button>
                    </form>

                    <div className="sc-table-wrap">
                        <table className="sc-table">
                            <thead>
                                <tr>
                                    <th>Metode</th>
                                    <th>Nama Tujuan</th>
                                    <th>Nomor / Akun</th>
                                    <th>Pemilik</th>
                                    <th>Keterangan</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {accounts.data?.length > 0 ? (
                                    accounts.data.map(account => (
                                        <tr key={account.id}>
                                            <td>
                                                <span className="sc-beneficiary-count">
                                                    {getMethodIcon(account.payment_method)}
                                                    {methodLabels[account.payment_method] || account.payment_method}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="sc-campaign-name">
                                                    <strong>{getAccountName(account) || '-'}</strong>
                                                    {account.payment_method === 'qris' && account.qr_image && (
                                                        <small style={{ display: 'block', color: '#64748b' }}>
                                                            Gambar QRIS tersedia
                                                        </small>
                                                    )}
                                                </div>
                                            </td>

                                            <td>{getAccountNumber(account)}</td>

                                            <td>{account.account_holder || '-'}</td>

                                            <td>{account.description || '-'}</td>

                                            <td>
                                                <span className={`sc-status ${
                                                    account.is_active
                                                        ? 'sc-status-active'
                                                        : 'sc-status-inactive'
                                                }`}>
                                                    {account.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="sc-actions">
                                                    <button
                                                        type="button"
                                                        title="Edit tujuan pembayaran"
                                                        onClick={() => router.visit(
                                                            `/superadmin/rekening-donasi/${account.id}/edit`
                                                        )}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title={account.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                        onClick={() => toggleStatus(account)}
                                                    >
                                                        <Power size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Hapus tujuan pembayaran"
                                                        onClick={() => deleteAccount(account)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7">
                                            <div className="sc-empty">
                                                <CreditCard size={34} />
                                                <strong>Belum ada tujuan pembayaran</strong>
                                                <span>
                                                    Silakan tambahkan rekening bank,
                                                    QRIS, atau E-Wallet.
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="sc-pagination">
                        <span>
                            Menampilkan {accounts.from || 0}–{accounts.to || 0}
                            {' '}dari {accounts.total || 0} tujuan pembayaran
                        </span>

                        <div>
                            {accounts.links?.map((link, index) => (
                                <button
                                    key={index}
                                    disabled={!link.url || link.active}
                                    className={link.active ? 'active' : ''}
                                    onClick={() => link.url && router.visit(link.url)}
                                >
                                    {index === 0
                                        ? <ChevronLeft size={16} />
                                        : index === accounts.links.length - 1
                                            ? <ChevronRight size={16} />
                                            : <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                    }
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </SuperadminLayout>
    );
}
