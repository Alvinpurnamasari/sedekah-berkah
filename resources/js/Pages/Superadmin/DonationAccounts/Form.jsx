import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import { ArrowLeft, Landmark, Save, ImagePlus } from 'lucide-react';
import '../../../../css/superadmin-campaigns.css';

export default function DonationAccountForm({ account = null }) {
    const isEdit = Boolean(account);

    const { data, setData, post, processing, errors } = useForm({
        payment_method: account?.payment_method || 'bank_transfer',
        provider_name: account?.provider_name || '',
        bank_name: account?.bank_name || '',
        account_number: account?.account_number || '',
        account_holder: account?.account_holder || '',
        description: account?.description || '',
        qr_image: null,
        is_active: account ? Boolean(account.is_active) : true,
    });

    const isBank = data.payment_method === 'bank_transfer';
    const isQris = data.payment_method === 'qris';
    const isEwallet = data.payment_method === 'ewallet';

    function handleSubmit(e) {
        e.preventDefault();

        const options = {
            forceFormData: true,
        };

        if (isEdit) {
            post(`/superadmin/rekening-donasi/${account.id}`, {
                ...options,
                data: {
                    ...data,
                    _method: 'put',
                },
            });
        } else {
            post('/superadmin/rekening-donasi', options);
        }
    }

    return (
        <SuperadminLayout
            title={isEdit ? 'Edit Tujuan Donasi' : 'Tambah Tujuan Donasi'}
            activeMenu="donation-accounts"
        >
            <Head title={`${isEdit ? 'Edit' : 'Tambah'} Tujuan Donasi - Sedekah Berkah`} />

            <div className="sc-page">
                <section className="sc-intro">
                    <div>
                        <span className="sc-eyebrow">PENGELOLAAN KEUANGAN</span>
                        <h2>{isEdit ? 'Edit Tujuan Donasi' : 'Tambah Tujuan Donasi'}</h2>
                        <p>Kelola rekening bank, QRIS, dan akun E-Wallet penerima donasi.</p>
                    </div>

                    <Link href="/superadmin/rekening-donasi" className="sc-secondary">
                        <ArrowLeft size={17} /> Kembali
                    </Link>
                </section>

                <section className="sc-panel sc-form-panel">
                    <div className="sc-form-heading">
                        <div className="sc-form-icon">
                            <Landmark size={22} />
                        </div>
                        <div>
                            <h3>Informasi Tujuan Pembayaran</h3>
                            <p>Isi informasi sesuai metode pembayaran yang dipilih.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="sc-form-grid">
                            <div className="sc-field sc-full">
                                <label htmlFor="payment_method">
                                    Metode Pembayaran <span>*</span>
                                </label>
                                <select
                                    id="payment_method"
                                    value={data.payment_method}
                                    onChange={e => {
                                        setData({
                                            ...data,
                                            payment_method: e.target.value,
                                            qr_image: null,
                                        });
                                    }}
                                    required
                                >
                                    <option value="bank_transfer">Transfer Bank</option>
                                    <option value="qris">QRIS</option>
                                    <option value="ewallet">E-Wallet</option>
                                </select>
                                {errors.payment_method && (
                                    <small className="sc-error">{errors.payment_method}</small>
                                )}
                            </div>

                            {isBank && (
                                <>
                                    <div className="sc-field">
                                        <label htmlFor="bank_name">Nama Bank <span>*</span></label>
                                        <input
                                            id="bank_name"
                                            value={data.bank_name}
                                            onChange={e => setData('bank_name', e.target.value)}
                                            placeholder="Contoh: Bank BRI"
                                            required
                                        />
                                        {errors.bank_name && <small className="sc-error">{errors.bank_name}</small>}
                                    </div>

                                    <div className="sc-field">
                                        <label htmlFor="account_number">Nomor Rekening <span>*</span></label>
                                        <input
                                            id="account_number"
                                            value={data.account_number}
                                            onChange={e => setData('account_number', e.target.value)}
                                            placeholder="Masukkan nomor rekening"
                                            required
                                        />
                                        {errors.account_number && <small className="sc-error">{errors.account_number}</small>}
                                    </div>

                                    <div className="sc-field sc-full">
                                        <label htmlFor="account_holder">Nama Pemilik Rekening <span>*</span></label>
                                        <input
                                            id="account_holder"
                                            value={data.account_holder}
                                            onChange={e => setData('account_holder', e.target.value)}
                                            placeholder="Contoh: Yayasan Sedekah Berkah"
                                            required
                                        />
                                        {errors.account_holder && <small className="sc-error">{errors.account_holder}</small>}
                                    </div>
                                </>
                            )}

                            {isEwallet && (
                                <>
                                    <div className="sc-field">
                                        <label htmlFor="provider_name">Nama E-Wallet <span>*</span></label>
                                        <select
                                            id="provider_name"
                                            value={data.provider_name}
                                            onChange={e => setData('provider_name', e.target.value)}
                                            required
                                        >
                                            <option value="">Pilih E-Wallet</option>
                                            <option value="DANA">DANA</option>
                                            <option value="OVO">OVO</option>
                                            <option value="GoPay">GoPay</option>
                                            <option value="ShopeePay">ShopeePay</option>
                                            <option value="LinkAja">LinkAja</option>
                                            <option value="Lainnya">Lainnya</option>
                                        </select>
                                        {errors.provider_name && <small className="sc-error">{errors.provider_name}</small>}
                                    </div>

                                    <div className="sc-field">
                                        <label htmlFor="account_number">Nomor E-Wallet <span>*</span></label>
                                        <input
                                            id="account_number"
                                            value={data.account_number}
                                            onChange={e => setData('account_number', e.target.value)}
                                            placeholder="Masukkan nomor akun"
                                            required
                                        />
                                        {errors.account_number && <small className="sc-error">{errors.account_number}</small>}
                                    </div>

                                    <div className="sc-field sc-full">
                                        <label htmlFor="account_holder">Nama Pemilik Akun <span>*</span></label>
                                        <input
                                            id="account_holder"
                                            value={data.account_holder}
                                            onChange={e => setData('account_holder', e.target.value)}
                                            placeholder="Nama pemilik akun E-Wallet"
                                            required
                                        />
                                        {errors.account_holder && <small className="sc-error">{errors.account_holder}</small>}
                                    </div>
                                </>
                            )}

                            {isQris && (
                                <>
                                    <div className="sc-field sc-full">
                                        <label htmlFor="provider_name">Nama QRIS <span>*</span></label>
                                        <input
                                            id="provider_name"
                                            value={data.provider_name}
                                            onChange={e => setData('provider_name', e.target.value)}
                                            placeholder="Contoh: QRIS Yayasan Sedekah Berkah"
                                            required
                                        />
                                        {errors.provider_name && <small className="sc-error">{errors.provider_name}</small>}
                                    </div>

                                    <div className="sc-field sc-full">
                                        <label htmlFor="qr_image">
                                            Gambar QRIS {!isEdit || !account?.qr_image ? <span>*</span> : null}
                                        </label>

                                        {isEdit && account?.qr_image && !data.qr_image && (
                                            <div style={{ marginBottom: 12 }}>
                                                <img
                                                    src={`/storage/${account.qr_image}`}
                                                    alt="QRIS saat ini"
                                                    style={{
                                                        width: 190,
                                                        maxWidth: '100%',
                                                        border: '1px solid #e5e7eb',
                                                        borderRadius: 10,
                                                        padding: 8,
                                                    }}
                                                />
                                                <p style={{ fontSize: 12, color: '#64748b' }}>
                                                    Gambar QRIS saat ini. Pilih file baru jika ingin menggantinya.
                                                </p>
                                            </div>
                                        )}

                                        <input
                                            id="qr_image"
                                            type="file"
                                            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                            onChange={e => setData('qr_image', e.target.files[0] || null)}
                                            required={!isEdit || !account?.qr_image}
                                        />
                                        <small style={{ color: '#64748b' }}>
                                            Format JPG, JPEG, atau PNG. Maksimal 2 MB.
                                        </small>
                                        {errors.qr_image && <small className="sc-error">{errors.qr_image}</small>}
                                    </div>
                                </>
                            )}

                            <div className="sc-field sc-full">
                                <label htmlFor="description">Keterangan</label>
                                <textarea
                                    id="description"
                                    rows="4"
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="Keterangan tambahan untuk donatur (opsional)"
                                />
                                {errors.description && <small className="sc-error">{errors.description}</small>}
                            </div>

                            <div className="sc-field sc-full">
                                <label>Status Tujuan Pembayaran</label>
                                <label className="sc-account-status">
                                    <input
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={e => setData('is_active', e.target.checked)}
                                    />
                                    <span>Aktif dan ditampilkan kepada donatur</span>
                                </label>
                                {errors.is_active && <small className="sc-error">{errors.is_active}</small>}
                            </div>
                        </div>

                        <div className="sc-form-footer">
                            <Link href="/superadmin/rekening-donasi" className="sc-secondary">
                                Batal
                            </Link>

                            <button type="submit" className="sc-primary" disabled={processing}>
                                <Save size={17} />
                                {processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Tujuan Pembayaran'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </SuperadminLayout>
    );
}
