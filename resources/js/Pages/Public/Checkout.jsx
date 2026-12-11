
import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import '../../../css/checkout.css';
import PublicLayout from '../../Components/PublicLayout';

const formatRupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const nominalPilihan = [5000, 10000, 25000, 50000, 100000];

const paymentMethods = [
    {
        value: 'qris',
        symbol: '▦',
        title: 'QRIS',
        description: 'Semua e-wallet dan mobile banking',
    },
    {
        value: 'bank_transfer',
        symbol: '¤',
        title: 'Transfer Bank',
        description: 'Transfer melalui rekening bank tujuan',
    },
    {
        value: 'ewallet',
        symbol: '▣',
        title: 'E-Wallet',
        description: 'GoPay, OVO, DANA, dan lainnya',
    },
];

const CHECKOUT_DRAFT_KEY = 'sedekah_berkah_checkout_draft';

export default function Checkout({ slug, donationAccounts = [] }) {
    const { auth = {} } = usePage().props;
    const isLoggedIn = Boolean(auth.user);

    const [campaign, setCampaign] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Nominal donasi
    const [amount, setAmount] = useState(25000);
    const [customAmount, setCustomAmount] = useState('');

    // Data pensedekah
    const [targetId, setTargetId] = useState('');
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [anon, setAnon] = useState(false);
    const [message, setMessage] = useState('');

    // Dukungan operasional
    const [supportEnabled, setSupportEnabled] = useState(false);
    const [supportAmount, setSupportAmount] = useState(0);

    // Metode pembayaran
    const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
    const [selectedDonationAccountId, setSelectedDonationAccountId] =
        useState('');

    // Status transaksi
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);

    // Upload bukti pembayaran
    const [proofFile, setProofFile] = useState(null);
    const [proofBusy, setProofBusy] = useState(false);
    const [proofMessage, setProofMessage] = useState('');
    const [proofError, setProofError] = useState('');

    const [copiedAccountId, setCopiedAccountId] = useState(null);

    // Tujuan pembayaran berdasarkan metode
    const filteredDonationAccounts = useMemo(
        () =>
            donationAccounts.filter(
                (account) => account.payment_method === paymentMethod
            ),
        [donationAccounts, paymentMethod]
    );

    // Tujuan pembayaran yang dipilih
    const selectedDonationAccount = filteredDonationAccounts.find(
        (account) =>
            String(account.id) === String(selectedDonationAccountId)
    );

    // Mengambil data kampanye
    useEffect(() => {
        axios
            .get(`/api/v1/campaigns/${slug}`)
            .then((response) => {
                const data = response.data.data;
                setCampaign(data);

                if (data.beneficiary_targets?.length) {
                    setTargetId(String(data.beneficiary_targets[0].id));
                }
            })
            .catch(() => {
                setError('Kampanye tidak ditemukan atau belum tersedia.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [slug]);

    // Mengembalikan data checkout setelah login
    useEffect(() => {
        if (!isLoggedIn) return;

        try {
            const savedDraft = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
            if (!savedDraft) return;

            const draft = JSON.parse(savedDraft);
            if (draft.slug !== slug) return;

            setAmount(draft.amount ?? 25000);
            setCustomAmount(draft.customAmount ?? '');
            setTargetId(draft.targetId ?? '');
            setName(draft.name ?? '');
            setContact(draft.contact ?? '');
            setAnon(draft.anon ?? false);
            setMessage(draft.message ?? '');
            setSupportEnabled(draft.supportEnabled ?? false);
            setSupportAmount(draft.supportAmount ?? 0);
            setPaymentMethod(draft.paymentMethod ?? 'bank_transfer');
            setSelectedDonationAccountId(
                draft.selectedDonationAccountId ?? ''
            );

            sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
        } catch (err) {
            console.error('Gagal memulihkan data checkout:', err);
            sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
        }
    }, [isLoggedIn, slug]);

    // Simpan data checkout sebelum login
    function saveCheckoutDraft() {
        const draft = {
            slug,
            amount,
            customAmount,
            targetId,
            name,
            contact,
            anon,
            message,
            supportEnabled,
            supportAmount,
            paymentMethod,
            selectedDonationAccountId,
        };

        sessionStorage.setItem(
            CHECKOUT_DRAFT_KEY,
            JSON.stringify(draft)
        );
    }

    // Perhitungan nominal
    const selectedAmount = Number(customAmount || amount);

    const operationalAmount = supportEnabled
        ? Number(supportAmount || 0)
        : 0;

    const total = useMemo(
        () => selectedAmount + operationalAmount,
        [selectedAmount, operationalAmount]
    );

    // Target penerima
    const selectedTarget = campaign?.beneficiary_targets?.find(
        (target) => String(target.id) === String(targetId)
    );

    // Salin nomor rekening atau e-wallet
    async function copyAccountNumber(account) {
        try {
            await navigator.clipboard.writeText(account.account_number);
            setCopiedAccountId(account.id);
            alert('Nomor berhasil disalin.');
        } catch {
            alert('Gagal menyalin nomor. Silakan salin secara manual.');
        }
    }

    // Memilih metode pembayaran
    function handlePaymentMethodChange(method) {
        setPaymentMethod(method);
        setSelectedDonationAccountId('');
    }

    // Memilih tujuan pembayaran
    function handleDonationAccountChange(accountId) {
        setSelectedDonationAccountId(String(accountId));
    }

    // Membuat instruksi pembayaran
    async function submitDonation(event) {
        event.preventDefault();

        if (!campaign) return;

        if (!isLoggedIn) {
            saveCheckoutDraft();

            router.visit(
                `/login?redirect=${encodeURIComponent(`/checkout/${slug}`)}`
            );
            return;
        }

        if (!Number.isInteger(selectedAmount) || selectedAmount < 5000) {
            alert('Nominal sedekah minimal Rp5.000.');
            return;
        }

        if (
            !Number.isInteger(operationalAmount) ||
            operationalAmount < 0
        ) {
            alert('Nominal dukungan operasional tidak valid.');
            return;
        }

        if (!name.trim()) {
            alert('Silakan isi nama pensedekah.');
            return;
        }

        if (!selectedDonationAccount) {
            alert('Silakan pilih tujuan pembayaran terlebih dahulu.');
            return;
        }

        if (
            paymentMethod === 'qris' &&
            !selectedDonationAccount.qr_image
        ) {
            alert('Gambar QRIS belum tersedia.');
            return;
        }

        setBusy(true);

        try {
            // Menampilkan instruksi pembayaran.
            // Data donasi dicatat saat bukti pembayaran dikirim.
            setResult({
                donation_code: null,
                total_amount: total,
                payment_method: paymentMethod,
                account: selectedDonationAccount,
            });

            setProofFile(null);
            setProofError('');
            setProofMessage('');
        } finally {
            setBusy(false);
        }
    }

    // Upload bukti pembayaran
    async function uploadTransferProof(event) {
        event.preventDefault();

        if (!result || !proofFile) {
            setProofError('Silakan pilih foto bukti pembayaran.');
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/png'];

        if (!allowedTypes.includes(proofFile.type)) {
            setProofError('Format file harus JPG, JPEG, atau PNG.');
            return;
        }

        if (proofFile.size > 2 * 1024 * 1024) {
            setProofError('Ukuran file maksimal 2 MB.');
            return;
        }

        setProofBusy(true);
        setProofError('');
        setProofMessage('');

        try {
            const formData = new FormData();

            formData.append('proof', proofFile);
            formData.append('campaign_id', campaign.id);
            formData.append('beneficiary_target_id', targetId || '');

            formData.append('donor[name]', name.trim());
            formData.append(
                'donor[email]',
                contact.includes('@') ? contact.trim() : ''
            );
            formData.append(
                'donor[phone]',
                contact.includes('@') ? '' : contact.trim()
            );

            formData.append('donation_amount', selectedAmount);
            formData.append('operational_support', operationalAmount);
            formData.append('is_anonymous', anon ? '1' : '0');
            formData.append('message', message.trim());
            formData.append('payment_method', paymentMethod);
            formData.append(
                'donation_account_id',
                selectedDonationAccountId
            );

            const response = await axios.post(
                '/api/v1/donations/proof',
                formData
            );

            const data = response.data.data;

            setResult((previous) => ({
                ...previous,
                donation_code: data.donation_code,
                payment_status: data.payment_status,
            }));

            setProofMessage(
                response.data.message ||
                    'Bukti pembayaran berhasil dikirim dan menunggu verifikasi.'
            );

            setProofFile(null);
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            const firstError = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null;

            setProofError(
                firstError ||
                    err.response?.data?.message ||
                    'Bukti pembayaran gagal dikirim. Silakan coba kembali.'
            );
        } finally {
            setProofBusy(false);
        }
    }

    // Tampilan loading
    if (loading) {
        return (
            <div className="checkout-loading">
                Memuat kampanye...
            </div>
        );
    }

    // Tampilan error
    if (error || !campaign) {
        return (
            <div className="checkout-loading">
                <p>{error || 'Kampanye tidak ditemukan.'}</p>
                <Link href="/program">Kembali ke program</Link>
            </div>
        );
    }

    // Nama metode pembayaran
    const selectedPaymentMethod = paymentMethods.find(
        (method) => method.value === result?.payment_method
    );

    // Alamat gambar QRIS
    const qrImageUrl = result?.account?.qr_image
        ? `/storage/${result.account.qr_image}`
        : null;

    return (
        <main className="checkout-page">
            <Head title={`Checkout - ${campaign.title}`} />


            <div className="checkout-container">
                <Link
                    href={`/program/${slug}`}
                    className="checkout-back"
                >
                    ← Kembali ke kampanye
                </Link>

                {/* HALAMAN INSTRUKSI PEMBAYARAN */}
                {result ? (
                    <section className="checkout-success">
                        <div className="success-icon">✓</div>

                        <h1>
                            {result.payment_status
                                ? 'Terima kasih atas sedekah Anda!'
                                : 'Selesaikan Pembayaran Anda'}
                        </h1>
                       <p>
                            {result.payment_status
                                ? 'Bukti pembayaran berhasil dikirim. Donasi Anda sedang menunggu verifikasi pengelola.'
                                : 'Silakan selesaikan pembayaran dan unggah bukti pembayaran agar donasi Anda tercatat.'}
                        </p>

                        <div className="success-detail">
                            {result.donation_code && (
                                <>
                                    <span>Kode donasi</span>
                                    <strong>{result.donation_code}</strong>
                                </>
                            )}

                            <span>Total pembayaran</span>
                            <strong className="success-total">
                                {formatRupiah(result.total_amount)}
                            </strong>

                            <span>Metode pembayaran</span>
                            <strong>
                                {selectedPaymentMethod?.title || '-'}
                            </strong>

                            <span>Status</span>
                            <strong>
                                {result.payment_status || 'Menunggu pembayaran'}
                            </strong>
                        </div>

                        {/* INSTRUKSI TRANSFER BANK */}
                        {result.payment_method === 'bank_transfer' && (
                            <div className="selected-account-detail">
                                <strong>
                                    Silakan transfer ke rekening berikut
                                </strong>

                                <h3>{result.account.bank_name}</h3>

                                <div className="donation-account-number">
                                    {result.account.account_number}
                                </div>

                                <p>
                                    Atas nama: {result.account.account_holder}
                                </p>

                                <button
                                    type="button"
                                    className="donation-account-copy"
                                    onClick={() =>
                                        copyAccountNumber({
                                            id: 'success',
                                            account_number:
                                                result.account.account_number,
                                        })
                                    }
                                >
                                    {copiedAccountId === 'success'
                                        ? 'Tersalin'
                                        : 'Salin Nomor Rekening'}
                                </button>
                            </div>
                        )}

                        {/* INSTRUKSI QRIS */}
                        {result.payment_method === 'qris' && (
                            <div className="selected-account-detail">
                                <strong>
                                    Scan QRIS berikut untuk membayar
                                </strong>

                                {qrImageUrl && (
                                    <img
                                        src={qrImageUrl}
                                        alt="QRIS tujuan donasi"
                                        style={{
                                            display: 'block',
                                            width: '100%',
                                            maxWidth: '320px',
                                            height: 'auto',
                                            margin: '20px auto',
                                            objectFit: 'contain',
                                        }}
                                    />
                                )}

                                <h3>
                                    {result.account.provider_name ||
                                        result.account.description ||
                                        'QRIS'}
                                </h3>

                                {result.account.account_holder && (
                                    <p>
                                        Atas nama: {result.account.account_holder}
                                    </p>
                                )}

                                {result.account.description && (
                                    <p>{result.account.description}</p>
                                )}
                            </div>
                        )}

                        {/* INSTRUKSI E-WALLET */}
                        {result.payment_method === 'ewallet' && (
                            <div className="selected-account-detail">
                                <strong>
                                    Silakan transfer ke akun E-Wallet berikut
                                </strong>

                                <h3>{result.account.provider_name}</h3>

                                <div className="donation-account-number">
                                    {result.account.account_number}
                                </div>

                                {(result.account.account_holder ||
                                    result.account.description) && (
                                    <p className="ewallet-owner">
                                        Atas nama: {
                                            result.account.account_holder ||
                                            result.account.description
                                        }
                                    </p>
                                )}

                                <button
                                    type="button"
                                    className="donation-account-copy"
                                    onClick={() =>
                                        copyAccountNumber({
                                            id: 'success',
                                            account_number:
                                                result.account.account_number,
                                        })
                                    }
                                >
                                    {copiedAccountId === 'success'
                                        ? 'Tersalin'
                                        : 'Salin Nomor E-Wallet'}
                                </button>
                            </div>
                        )}


                        <p className="checkout-notice">
                            Pastikan jumlah pembayaran sesuai total pembayaran.
                            Donasi akan menunggu verifikasi pengelola setelah
                            bukti pembayaran dikirim.
                        </p>

                        
                        {/* UPLOAD BUKTI PEMBAYARAN */}
                        {!proofMessage ? (
                            <div className="transfer-proof-section">
                                <h3>Konfirmasi Pembayaran</h3>

                                <p>
                                    Setelah melakukan pembayaran, silakan
                                    unggah bukti pembayaran Anda.
                                </p>

                                <form onSubmit={uploadTransferProof}>
                                    <label className="checkout-label">
                                        Foto bukti pembayaran

                                        <input
                                            type="file"
                                            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                            required
                                            onChange={(event) => {
                                                setProofFile(
                                                    event.target.files?.[0] || null
                                                );
                                                setProofError('');
                                                setProofMessage('');
                                            }}
                                            disabled={proofBusy}
                                        />
                                    </label>

                                    {!proofFile && (
                                        <p
                                            style={{
                                                color: '#dc2626',
                                                fontSize: '13px',
                                                marginTop: '10px',
                                            }}
                                        >
                                            * Bukti pembayaran wajib diunggah agar donasi tercatat.
                                        </p>
                                    )}

                                    {proofFile && (
                                        <p>
                                            File dipilih:{' '}
                                            <strong>{proofFile.name}</strong>
                                        </p>
                                    )}

                                    {proofError && (
                                        <p
                                            role="alert"
                                            style={{ color: '#dc2626' }}
                                        >
                                            {proofError}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        className="checkout-primary"
                                        disabled={proofBusy}
                                    >
                                        {proofBusy
                                            ? 'Mengunggah...'
                                            : 'Unggah Bukti Pembayaran'}
                                    </button>

                                    <small>
                                        Format JPG, JPEG, atau PNG. Maksimal 2 MB.
                                    </small>
                                </form>
                            </div>
                        ) : (
                            <div className="payment-success-message">
                                <div className="success-icon">✓</div>

                                <h3>Bukti Pembayaran Berhasil Dikirim!</h3>

                                <p>
                                    Terima kasih atas sedekah Anda.
                                    Donasi telah tercatat dan menunggu verifikasi pengelola.
                                </p>

                                <strong>
                                    Kode Donasi: {result.donation_code}
                                </strong>
                            </div>
                        )}


                        <Link href="/program" className="checkout-primary">
                            Lihat program lainnya
                        </Link>
                    </section>
                ) : (
                    <form
                        onSubmit={submitDonation}
                        className="checkout-layout"
                    >
                        <div className="checkout-main">
                            {/* INFORMASI KAMPANYE */}
                            <section className="checkout-card campaign-summary">
                                <div className="campaign-thumb">♥</div>

                                <div>
                                    <span className="checkout-eyebrow">
                                        {campaign.category?.name ||
                                            'Program Sedekah'}
                                    </span>

                                    <h2>{campaign.title}</h2>

                                    <p>
                                        {campaign.location || 'Yogyakarta'}
                                    </p>
                                </div>
                            </section>

                            {/* TARGET PENERIMA */}
                            <section className="checkout-card">
                                <h2>
                                    <span>1</span>
                                    Pilih target penerima
                                </h2>

                                <p className="checkout-description">
                                    Tentukan kelompok penerima manfaat
                                    dari sedekah Anda.
                                </p>

                                <div className="target-options">
                                    {(campaign.beneficiary_targets || []).map(
                                        (target) => (
                                            <button
                                                type="button"
                                                key={target.id}
                                                className={`target-option ${
                                                    String(targetId) ===
                                                    String(target.id)
                                                        ? 'selected'
                                                        : ''
                                                }`}
                                                onClick={() =>
                                                    setTargetId(String(target.id))
                                                }
                                            >
                                                <strong>{target.name}</strong>

                                                <small>
                                                    {target.description ||
                                                        'Penerima manfaat kampanye'}
                                                </small>

                                                {String(targetId) ===
                                                    String(target.id) && (
                                                    <span className="target-check">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        className={`target-option ${
                                            targetId === '' ? 'selected' : ''
                                        }`}
                                        onClick={() => setTargetId('')}
                                    >
                                        <strong>
                                            Serahkan kepada Pengelola
                                        </strong>

                                        <small>
                                            Pengelola menyalurkan sesuai kebutuhan.
                                        </small>

                                        {targetId === '' && (
                                            <span className="target-check">
                                                ✓
                                            </span>
                                        )}
                                    </button>
                                </div>
                            </section>

                            {/* NOMINAL SEDEKAH */}
                            <section className="checkout-card">
                                <h2>
                                    <span>2</span>
                                    Nominal sedekah
                                </h2>

                                <div className="amount-options">
                                    {nominalPilihan.map((value) => (
                                        <button
                                            type="button"
                                            key={value}
                                            className={
                                                !customAmount && amount === value
                                                    ? 'amount-option selected'
                                                    : 'amount-option'
                                            }
                                            onClick={() => {
                                                setAmount(value);
                                                setCustomAmount('');
                                            }}
                                        >
                                            {formatRupiah(value)}
                                        </button>
                                    ))}
                                </div>

                                <label className="checkout-label">
                                    Nominal lainnya (Rp)

                                    <input
                                        type="number"
                                        min="5000"
                                        step="1000"
                                        value={customAmount}
                                        onChange={(event) =>
                                            setCustomAmount(event.target.value)
                                        }
                                        placeholder="Masukkan nominal sendiri"
                                    />
                                </label>
                            </section>

                            {/* DATA PENSEDEKAH */}
                            <section className="checkout-card">
                                <h2>
                                    <span>3</span>
                                    Data pensedekah
                                </h2>

                                <label className="checkout-label">
                                    Nama lengkap

                                    <input
                                        type="text"
                                        required
                                        maxLength="120"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        placeholder="Nama lengkap atau Hamba Allah"
                                    />
                                </label>

                                <label className="checkout-label">
                                    Email atau nomor WhatsApp

                                    <input
                                        type="text"
                                        value={contact}
                                        onChange={(event) =>
                                            setContact(event.target.value)
                                        }
                                        placeholder="Email atau nomor WhatsApp"
                                    />
                                </label>

                                <label className="checkout-check">
                                    <input
                                        type="checkbox"
                                        checked={anon}
                                        onChange={(event) =>
                                            setAnon(event.target.checked)
                                        }
                                    />

                                    <span>
                                        Sembunyikan nama saya (Hamba Allah)
                                    </span>
                                </label>

                                <label className="checkout-label">
                                    Doa atau pesan (opsional)

                                    <textarea
                                        rows="3"
                                        maxLength="500"
                                        value={message}
                                        onChange={(event) =>
                                            setMessage(event.target.value)
                                        }
                                        placeholder="Tuliskan doa atau pesan..."
                                    />
                                </label>

                                {/* DUKUNGAN OPERASIONAL */}
                                <div className="support-box">
                                    <label className="checkout-check">
                                        <input
                                            type="checkbox"
                                            checked={supportEnabled}
                                            onChange={(event) => {
                                                setSupportEnabled(
                                                    event.target.checked
                                                );

                                                if (!event.target.checked) {
                                                    setSupportAmount(0);
                                                }
                                            }}
                                        />

                                        <span>
                                            <strong>
                                                Dukung biaya operasional (sukarela)
                                            </strong>

                                            <small>
                                                Bantuan untuk relawan, logistik,
                                                dan dokumentasi. Tidak wajib.
                                            </small>
                                        </span>
                                    </label>

                                    {supportEnabled && (
                                        <label className="checkout-label">
                                            Nominal dukungan operasional (Rp)

                                            <input
                                                type="number"
                                                min="0"
                                                step="1000"
                                                value={supportAmount}
                                                onChange={(event) =>
                                                    setSupportAmount(
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Masukkan nominal dukungan"
                                            />
                                        </label>
                                    )}
                                </div>
                            </section>

                            {/* METODE PEMBAYARAN */}
                            <section className="checkout-card">
                                <h2>
                                    <span>4</span>
                                    Metode pembayaran
                                </h2>

                                <div className="payment-options">
                                    {paymentMethods.map((method) => (
                                        <button
                                            type="button"
                                            key={method.value}
                                            className={`payment-option ${
                                                paymentMethod === method.value
                                                    ? 'selected'
                                                    : ''
                                            }`}
                                            onClick={() =>
                                                handlePaymentMethodChange(
                                                    method.value
                                                )
                                            }
                                        >
                                            <span className="payment-symbol">
                                                {method.symbol}
                                            </span>

                                            <span>
                                                <strong>{method.title}</strong>
                                                <small>{method.description}</small>
                                            </span>

                                            <span className="payment-radio">
                                                {paymentMethod === method.value
                                                    ? '●'
                                                    : '○'}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                {/* PILIH TUJUAN PEMBAYARAN */}
                                <div className="donation-accounts">
                                    <h3>
                                        {paymentMethod === 'bank_transfer'
                                            ? 'Pilih Bank Tujuan'
                                            : paymentMethod === 'qris'
                                              ? 'Pilih QRIS Tujuan'
                                              : 'Pilih E-Wallet Tujuan'}
                                    </h3>

                                    <p className="donation-accounts-description">
                                        Pilih salah satu tujuan pembayaran aktif.
                                    </p>

                                    {filteredDonationAccounts.length > 0 ? (
                                        <div className="donation-account-list">
                                            {filteredDonationAccounts.map(
                                                (account) => {
                                                    const isSelected =
                                                        String(
                                                            selectedDonationAccountId
                                                        ) === String(account.id);

                                                    return (
                                                        <div
                                                            key={account.id}
                                                            role="button"
                                                            tabIndex={0}
                                                            aria-pressed={isSelected}
                                                            className={`donation-account-item ${
                                                                isSelected
                                                                    ? 'selected'
                                                                    : ''
                                                            }`}
                                                            onClick={() =>
                                                                handleDonationAccountChange(
                                                                    account.id
                                                                )
                                                            }
                                                            onKeyDown={(event) => {
                                                                if (
                                                                    event.key ===
                                                                        'Enter' ||
                                                                    event.key === ' '
                                                                ) {
                                                                    event.preventDefault();
                                                                    handleDonationAccountChange(
                                                                        account.id
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            <div className="donation-account-info">
                                                                {paymentMethod ===
                                                                    'bank_transfer' && (
                                                                    <strong>
                                                                        {account.bank_name}
                                                                    </strong>
                                                                )}

                                                                {paymentMethod === 'qris' ? (
                                                                    <strong>
                                                                        {account.provider_name || account.description || 'QRIS'}
                                                                    </strong>
                                                                ) : paymentMethod === 'ewallet' ? (
                                                                    <strong>{account.provider_name || 'E-Wallet'}</strong>
                                                                ) : null}

                                                                {account.account_number && (
                                                                    <span className="donation-account-number">
                                                                        {
                                                                            account.account_number
                                                                        }
                                                                    </span>
                                                                )}

                                                                {account.account_holder && (
                                                                    <span>
                                                                        Atas nama:{' '}
                                                                        {
                                                                            account.account_holder
                                                                        }
                                                                    </span>
                                                                )}

                                                                {account.description && (
                                                                    <small>
                                                                        {
                                                                            account.description
                                                                        }
                                                                    </small>
                                                                )}
                                                            </div>

                                                            <span className="payment-radio">
                                                                {isSelected
                                                                    ? '●'
                                                                    : '○'}
                                                            </span>
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    ) : (
                                        <p className="donation-accounts-empty">
                                            Belum ada tujuan pembayaran aktif
                                            untuk metode ini. Silakan hubungi
                                            pengelola.
                                        </p>
                                    )}
                                </div>

                                <p className="checkout-notice">
                                    Pembayaran dilakukan secara manual.
                                    Donasi akan menunggu verifikasi pengelola
                                    setelah bukti pembayaran dikirim.
                                </p>
                            </section>
                        </div>

                        {/* RINGKASAN PEMBAYARAN */}
                        <aside className="checkout-sidebar">
                            <div className="checkout-card payment-summary">
                                <h3>Ringkasan sedekah</h3>

                                <div className="summary-campaign">
                                    {campaign.title}
                                </div>

                                <div className="summary-line">
                                    <span>Sedekah</span>
                                    <strong>
                                        {formatRupiah(selectedAmount)}
                                    </strong>
                                </div>

                                <div className="summary-line">
                                    <span>Dukungan operasional</span>
                                    <strong>
                                        {formatRupiah(operationalAmount)}
                                    </strong>
                                </div>

                                <div className="summary-line">
                                    <span>Penerima</span>
                                    <strong>
                                        {selectedTarget?.name ||
                                            'Dikelola pengelola'}
                                    </strong>
                                </div>

                                <div className="summary-total">
                                    <span>Total pembayaran</span>
                                    <strong>{formatRupiah(total)}</strong>
                                </div>

                                {selectedDonationAccount && (
                                    <div className="summary-line">
                                        <span>Tujuan pembayaran</span>
                                        <strong>
                                        {paymentMethod === 'bank_transfer'
                                            ? selectedDonationAccount.bank_name
                                            : paymentMethod === 'qris'
                                            ? selectedDonationAccount.provider_name ||
                                                selectedDonationAccount.description ||
                                                'QRIS'
                                            : selectedDonationAccount.provider_name}
                                        </strong>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="checkout-primary"
                                    disabled={
                                        busy ||
                                        filteredDonationAccounts.length === 0 ||
                                        !selectedDonationAccount
                                    }
                                >
                                    {busy ? 'Memproses...' : 'Buat Donasi'}
                                </button>

                                <p className="checkout-secure">
                                    {isLoggedIn
                                        ? 'Transaksi akan diproses melalui akun Pensedekah Anda.'
                                        : 'Silakan login ke akun Pensedekah untuk membuat transaksi.'}
                                </p>
                            </div>
                        </aside>
                    </form>
                )}
            </div>
        </main>
        
    );
}
Checkout.layout = (page) => (
    <PublicLayout>{page}</PublicLayout>
);