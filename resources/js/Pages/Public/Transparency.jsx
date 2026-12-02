
import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

// ======================================================
// HELPER
// ======================================================

const rupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

const dateFormat = (value) => {
    if (!value) return '-';

    return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};

const summaryItems = (summary = {}) => [
    {
        label: 'Total Dana Terkumpul',
        value: rupiah(summary.donationTotal),
        icon: '💰',
        description: 'Donasi yang sudah berhasil dibayarkan',
        color: '#16845b',
        background: '#e9f7ef',
    },
    {
        label: 'Total Dana Disalurkan',
        value: rupiah(summary.distributedTotal),
        icon: '🤲',
        description: 'Biaya penyaluran yang tercatat',
        color: '#2875c7',
        background: '#edf5ff',
    },
    {
        label: 'Penerima Manfaat',
        value: `${Number(summary.beneficiaryTotal || 0).toLocaleString('id-ID')} orang`,
        icon: '👥',
        description: 'Penerima dari laporan yang dipublikasikan',
        color: '#9a6a16',
        background: '#fff7e8',
    },
    {
        label: 'Pengeluaran Tambahan',
        value: rupiah(summary.additionalExpenseTotal),
        icon: '📋',
        description: 'Pengeluaran tambahan yang disetujui',
        color: '#7952b3',
        background: '#f4efff',
    },
];

// ======================================================
// KOMPONEN RINCIAN PENGELUARAN
// ======================================================

function ExpenseList({ expenses = [] }) {
    if (!expenses.length) {
        return (
            <p className="muted" style={{ margin: 0 }}>
                Belum ada rincian pengeluaran.
            </p>
        );
    }

    return (
        <div style={{ width: '100%' }}>
            {expenses.map((expense) => (
                <div
                    key={expense.id}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr) auto',
                        alignItems: 'center',
                        gap: 14,
                        padding: '14px 4px',
                        borderBottom: '1px solid #edf1ee',
                    }}
                >
                    <div style={{ minWidth: 0 }}>
                        <strong
                            style={{
                                display: 'block',
                                color: '#243b30',
                                fontSize: 14,
                                overflowWrap: 'anywhere',
                            }}
                        >
                            {expense.expense_category || 'Lainnya'}
                        </strong>

                        <span
                            style={{
                                display: 'block',
                                marginTop: 5,
                                color: '#819087',
                                fontSize: 13,
                                overflowWrap: 'anywhere',
                            }}
                        >
                            {expense.description || '-'}
                        </span>
                    </div>

                    <strong
                        style={{
                            color: '#087747',
                            fontSize: 14,
                            textAlign: 'right',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {rupiah(expense.amount)}
                    </strong>
                </div>
            ))}
        </div>
    );
}

// ======================================================
// GALERI DOKUMENTASI FOTO DAN VIDEO
// ======================================================

function DocumentGallery({ documents = [] }) {
    if (!documents.length) return null;

    return (
        <div style={{ marginTop: 30 }}>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                    marginBottom: 16,
                }}
            >
                <div>
                    <h4
                        style={{
                            fontSize: 16,
                            color: '#243b30',
                            margin: 0,
                            fontWeight: 750,
                        }}
                    >
                        Dokumentasi Kegiatan
                    </h4>

                    <p
                        style={{
                            margin: '5px 0 0',
                            fontSize: 12,
                            color: '#89958e',
                        }}
                    >
                        Foto dan video kegiatan penyaluran.
                    </p>
                </div>

                <span
                    style={{
                        fontSize: 12,
                        color: '#16845b',
                        background: '#e9f7ef',
                        padding: '6px 11px',
                        borderRadius: 20,
                        fontWeight: 650,
                    }}
                >
                    {documents.length} dokumentasi
                </span>
            </div>

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns:
                        'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
                    gap: 16,
                }}
            >
                {documents.map((document) => {
                    const isVideo = document.file_type === 'video';

                    return (
                        <a
                            key={document.id}
                            href={`/dokumentasi/${document.id}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                                display: 'block',
                                color: 'inherit',
                                textDecoration: 'none',
                                borderRadius: 15,
                                overflow: 'hidden',
                                border: '1px solid #e8eee9',
                                background: '#fff',
                                boxShadow:
                                    '0 3px 12px rgba(25,70,45,0.04)',
                            }}
                        >
                            <div
                                style={{
                                    position: 'relative',
                                    background: '#f2f5f2',
                                }}
                            >
                                {isVideo ? (
                                    <div
                                        style={{
                                            aspectRatio: '16 / 10',
                                            display: 'grid',
                                            placeItems: 'center',
                                            color: '#fff',
                                            background: '#193b2b',
                                        }}
                                    >
                                        <span style={{ fontSize: 42 }}>
                                            ▶
                                        </span>
                                    </div>
                                ) : (
                                    <img
                                        src={`/dokumentasi/${document.id}`}
                                        alt={
                                            document.caption ||
                                            'Dokumentasi penyaluran'
                                        }
                                        loading="lazy"
                                        style={{
                                            display: 'block',
                                            width: '100%',
                                            aspectRatio: '16 / 10',
                                            objectFit: 'contain',
                                            background: '#f2f5f2',
                                        }}
                                    />
                                )}

                                <span
                                    style={{
                                        position: 'absolute',
                                        top: 10,
                                        left: 10,
                                        padding: '5px 9px',
                                        borderRadius: 20,
                                        background: 'rgba(255,255,255,0.95)',
                                        color: '#16845b',
                                        fontSize: 10,
                                        fontWeight: 700,
                                    }}
                                >
                                    {isVideo ? 'VIDEO' : 'FOTO'}
                                </span>
                            </div>

                            <div style={{ padding: '14px 15px' }}>
                                <strong
                                    style={{
                                        display: 'block',
                                        fontSize: 13,
                                        color: '#243b30',
                                        lineHeight: 1.5,
                                    }}
                                >
                                    {document.caption ||
                                        'Dokumentasi kegiatan'}
                                </strong>

                                <span
                                    style={{
                                        display: 'block',
                                        marginTop: 7,
                                        fontSize: 11,
                                        color: '#16845b',
                                        fontWeight: 600,
                                    }}
                                >
                                    Lihat dokumentasi →
                                </span>
                            </div>
                        </a>
                    );
                })}
            </div>
        </div>
    );
}

// ======================================================
// KARTU LAPORAN PENYALURAN
// ======================================================

function ReportCard({ report }) {
    return (
        <article
            style={{
                padding: 26,
                border: '1px solid #e8eee9',
                borderRadius: 20,
                boxShadow: '0 6px 24px rgba(25,70,45,0.05)',
                background: '#fff',
                minWidth: 0,
            }}
        >
            {/* Header laporan */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 14,
                    marginBottom: 24,
                }}
            >
                <div style={{ minWidth: 0 }}>
                    <span
                        style={{
                            display: 'inline-block',
                            fontSize: 11,
                            fontWeight: 700,
                            color: '#087747',
                            background: '#e9f6ee',
                            borderRadius: 20,
                            padding: '6px 12px',
                            marginBottom: 12,
                        }}
                    >
                        Laporan penyaluran
                    </span>

                    <h3
                        style={{
                            margin: 0,
                            color: '#193b2b',
                            fontSize: 22,
                            lineHeight: 1.4,
                            fontWeight: 750,
                            overflowWrap: 'anywhere',
                        }}
                    >
                        {report.title}
                    </h3>

                    <p
                        style={{
                            margin: '8px 0 0',
                            color: '#718078',
                            fontSize: 13,
                            lineHeight: 1.6,
                        }}
                    >
                        {report.campaign_title || 'Program'}
                    </p>

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 7,
                            marginTop: 7,
                            color: '#819087',
                            fontSize: 12,
                        }}
                    >
                        <span>📍</span>
                        <span>
                            {report.location ||
                                'Lokasi tidak dicantumkan'}
                        </span>
                    </div>
                </div>

                <div
                    style={{
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 15,
                        background: '#e9f6ee',
                        fontSize: 23,
                    }}
                >
                    🤲
                </div>
            </div>

            {/* Informasi laporan */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns:
                        'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
                    gap: 13,
                    marginBottom: 26,
                }}
            >
                <div
                    style={{
                        background: '#f6f9f6',
                        border: '1px solid #edf1ee',
                        borderRadius: 15,
                        padding: 17,
                    }}
                >
                    <span style={{ color: '#819087', fontSize: 12 }}>
                        Tanggal kegiatan
                    </span>

                    <strong
                        style={{
                            display: 'block',
                            marginTop: 9,
                            color: '#243b30',
                            fontSize: 15,
                            lineHeight: 1.5,
                        }}
                    >
                        {dateFormat(report.distribution_date)}
                    </strong>
                </div>

                <div
                    style={{
                        background: '#edf7f1',
                        border: '1px solid #e1f0e6',
                        borderRadius: 15,
                        padding: 17,
                    }}
                >
                    <span style={{ color: '#718078', fontSize: 12 }}>
                        Biaya utama
                    </span>

                    <strong
                        style={{
                            display: 'block',
                            marginTop: 9,
                            color: '#087747',
                            fontSize: 18,
                        }}
                    >
                        {rupiah(report.total_cost)}
                    </strong>
                </div>

                <div
                    style={{
                        background: '#f6f9f6',
                        border: '1px solid #edf1ee',
                        borderRadius: 15,
                        padding: 17,
                    }}
                >
                    <span style={{ color: '#819087', fontSize: 12 }}>
                        Penerima manfaat
                    </span>

                    <strong
                        style={{
                            display: 'block',
                            marginTop: 9,
                            color: '#243b30',
                            fontSize: 18,
                        }}
                    >
                        {Number(
                            report.actual_quantity || 0
                        ).toLocaleString('id-ID')}{' '}
                        orang
                    </strong>
                </div>
            </div>

            {/* Rincian biaya */}
            <div
                style={{
                    borderTop: '1px solid #edf1ee',
                    paddingTop: 22,
                }}
            >
                <h4
                    style={{
                        margin: '0 0 15px',
                        color: '#243b30',
                        fontSize: 16,
                        fontWeight: 700,
                    }}
                >
                    Rincian biaya kegiatan
                </h4>

                <ExpenseList expenses={report.expenses || []} />
            </div>

            {/* Dokumentasi */}
            <DocumentGallery documents={report.documents || []} />
        </article>
    );
}

// ======================================================
// GRAFIK PERBANDINGAN DANA
// ======================================================

function MonthlyComparison({ data = [] }) {
    if (!data.length) return null;

    const formatMonth = (value) => {
        const [year, month] = value.split('-');

        return new Date(Number(year), Number(month) - 1, 1)
            .toLocaleDateString('id-ID', {
                month: 'long',
                year: 'numeric',
            });
    };

    const maxValue = Math.max(
        ...data.flatMap((item) => [
            Number(item.donations) || 0,
            Number(item.distributions) || 0,
        ]),
        1
    );

    return (
        <section style={{ marginBottom: 24 }}>
            <div
                style={{
                    background: '#fff',
                    border: '1px solid #e8eee9',
                    borderRadius: 18,
                    padding: 22,
                    boxShadow: '0 5px 22px rgba(25,70,45,0.05)',
                }}
            >
                <h3
                    style={{
                        margin: '0 0 6px',
                        color: '#193b2b',
                        fontSize: 18,
                    }}
                >
                    Perbandingan Dana
                </h3>

                <p
                    className="muted"
                    style={{
                        margin: '0 0 22px',
                        fontSize: 13,
                    }}
                >
                    Dana masuk dan dana disalurkan berdasarkan bulan.
                </p>

                <div
                    style={{
                        display: 'flex',
                        gap: 18,
                        flexWrap: 'wrap',
                        marginBottom: 24,
                    }}
                >
                    <span style={{ fontSize: 12, color: '#16845b' }}>
                        ● Dana masuk
                    </span>

                    <span style={{ fontSize: 12, color: '#2875c7' }}>
                        ● Dana disalurkan
                    </span>
                </div>

                {data.map((item) => (
                    <div
                        key={item.month}
                        style={{ marginBottom: 22 }}
                    >
                        <strong
                            style={{
                                display: 'block',
                                color: '#35483c',
                                fontSize: 13,
                                marginBottom: 10,
                            }}
                        >
                            {formatMonth(item.month)}
                        </strong>

                        {[
                            {
                                label: 'Masuk',
                                value: Number(item.donations) || 0,
                                color: '#16845b',
                            },
                            {
                                label: 'Disalurkan',
                                value: Number(item.distributions) || 0,
                                color: '#2875c7',
                            },
                        ].map((bar) => (
                            <div
                                key={bar.label}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        '85px minmax(0, 1fr)',
                                    alignItems: 'center',
                                    gap: 10,
                                    marginBottom: 9,
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: 12,
                                        color: '#718078',
                                    }}
                                >
                                    {bar.label}
                                </span>

                                <div
                                    style={{
                                        height: 13,
                                        background: '#f0f3f0',
                                        borderRadius: 20,
                                        overflow: 'hidden',
                                    }}
                                >
                                    <div
                                        style={{
                                            width: `${
                                                (bar.value / maxValue) * 100
                                            }%`,
                                            height: '100%',
                                            background: bar.color,
                                            borderRadius: 20,
                                            minWidth:
                                                bar.value > 0 ? 3 : 0,
                                        }}
                                    />
                                </div>

                                <strong
                                    style={{
                                        gridColumn: '2',
                                        fontSize: 12,
                                        color: '#35483c',
                                    }}
                                >
                                    {rupiah(bar.value)}
                                </strong>
                            </div>
                        ))}
                    </div>
                ))}

                <div
                    style={{
                        marginTop: 12,
                        padding: 13,
                        background: '#f6f9f6',
                        borderRadius: 12,
                        fontSize: 12,
                        color: '#718078',
                    }}
                >
                    Menampilkan {data.length} periode dengan transaksi
                    tercatat. Angka merupakan catatan dana masuk dan
                    penyaluran, bukan saldo kas atau rekening.
                </div>
            </div>
        </section>
    );
}

// ======================================================
// GRAFIK PENGELUARAN BERDASARKAN KATEGORI
// ======================================================

function ExpenseCategoryChart({ data = [] }) {
    if (!data.length) return null;

    const maxValue = Math.max(
        ...data.map((item) => Number(item.total) || 0),
        1
    );

    return (
        <section style={{ marginBottom: 42 }}>
            <div
                style={{
                    background: '#fff',
                    border: '1px solid #e8eee9',
                    borderRadius: 18,
                    padding: 22,
                    boxShadow: '0 5px 22px rgba(25,70,45,0.05)',
                }}
            >
                <h3
                    style={{
                        margin: '0 0 6px',
                        color: '#193b2b',
                        fontSize: 18,
                    }}
                >
                    Pengeluaran Berdasarkan Kategori
                </h3>

                <p
                    className="muted"
                    style={{
                        margin: '0 0 22px',
                        fontSize: 13,
                    }}
                >
                    Total pengeluaran yang telah disetujui.
                </p>

                {data.map((item) => {
                    const total = Number(item.total) || 0;

                    return (
                        <div
                            key={item.category}
                            style={{ marginBottom: 20 }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    gap: 12,
                                    marginBottom: 9,
                                }}
                            >
                                <strong
                                    style={{
                                        fontSize: 13,
                                        color: '#35483c',
                                    }}
                                >
                                    {item.category}
                                </strong>

                                <strong
                                    style={{
                                        fontSize: 13,
                                        color: '#087747',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {rupiah(total)}
                                </strong>
                            </div>

                            <div
                                style={{
                                    height: 12,
                                    background: '#edf2ee',
                                    borderRadius: 20,
                                    overflow: 'hidden',
                                }}
                            >
                                <div
                                    style={{
                                        width: `${
                                            (total / maxValue) * 100
                                        }%`,
                                        height: '100%',
                                        background: '#16845b',
                                        borderRadius: 20,
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

// ======================================================
// HALAMAN UTAMA TRANSPARANSI
// ======================================================

export default function Transparency({
    summary = {},
    reports = [],
    additionalExpenses = [],
}) {
    return (
        <PublicLayout>
            <Head title="Transparansi dan Laporan Penyaluran" />

            <main
                className="container"
                style={{
                    padding: '42px 0 64px',
                    maxWidth: 1240,
                }}
            >
                {/* HEADER */}
                <div
                    style={{
                        position: 'relative',
                        overflow: 'hidden',
                        padding: '38px 32px',
                        marginBottom: 32,
                        borderRadius: 22,
                        background:
                            'linear-gradient(120deg, #103d2b, #087747)',
                        color: '#fff',
                    }}
                >
                    <span
                        style={{
                            display: 'inline-block',
                            padding: '7px 13px',
                            borderRadius: 30,
                            background: 'rgba(255,255,255,0.14)',
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: 1,
                        }}
                    >
                        TRANSPARANSI SEDEKAH BERKAH
                    </span>

                    <h1
                        style={{
                            margin: '18px 0 10px',
                            fontSize: 'clamp(27px, 4vw, 38px)',
                            lineHeight: 1.2,
                            fontWeight: 800,
                        }}
                    >
                        Laporan Transparansi
                    </h1>

                    <p
                        style={{
                            maxWidth: 650,
                            margin: 0,
                            color: 'rgba(255,255,255,0.82)',
                            fontSize: 14,
                            lineHeight: 1.8,
                        }}
                    >
                        Transparansi pengelolaan dana sedekah, laporan
                        penyaluran, serta dokumentasi kegiatan untuk
                        memastikan setiap amanah tersampaikan dengan baik.
                    </p>
                </div>

                {/* GRAFIK */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns:
                            'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                        gap: 20,
                        marginBottom: 42,
                    }}
                >
                    <MonthlyComparison
                        data={summary.monthlyComparison || []}
                    />

                    <ExpenseCategoryChart
                        data={summary.expenseCategories || []}
                    />
                </div>

                {/* RINGKASAN KEUANGAN */}
                <section style={{ marginBottom: 48 }}>
                    <div style={{ marginBottom: 20 }}>
                        <h2
                            style={{
                                margin: '0 0 7px',
                                color: '#193b2b',
                                fontSize: 22,
                                fontWeight: 750,
                                letterSpacing: '-0.4px',
                            }}
                        >
                            Ringkasan Keuangan
                        </h2>

                        <p
                            className="muted"
                            style={{
                                margin: 0,
                                fontSize: 13,
                                lineHeight: 1.6,
                            }}
                        >
                            Ikhtisar dana dan hasil penyaluran yang telah
                            tercatat.
                        </p>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns:
                                'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                            gap: 18,
                        }}
                    >
                        {summaryItems(summary).map((item) => (
                            <div
                                key={item.label}
                                style={{
                                    padding: '23px 21px',
                                    borderRadius: 18,
                                    border: '1px solid #e8eee9',
                                    background: '#fff',
                                    boxShadow:
                                        '0 4px 18px rgba(25,70,45,0.045)',
                                    minWidth: 0,
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        marginBottom: 21,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 46,
                                            height: 46,
                                            flexShrink: 0,
                                            display: 'grid',
                                            placeItems: 'center',
                                            borderRadius: 14,
                                            background: item.background,
                                            fontSize: 22,
                                        }}
                                    >
                                        {item.icon}
                                    </div>

                                    <span
                                        style={{
                                            color: '#66776d',
                                            fontSize: 13,
                                            fontWeight: 650,
                                            lineHeight: 1.45,
                                        }}
                                    >
                                        {item.label}
                                    </span>
                                </div>

                                <strong
                                    style={{
                                        display: 'block',
                                        color: item.color,
                                        fontSize: 'clamp(19px, 2vw, 24px)',
                                        fontWeight: 750,
                                        lineHeight: 1.4,
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {item.value}
                                </strong>

                                <p
                                    style={{
                                        margin: '9px 0 0',
                                        color: '#89958e',
                                        fontSize: 12,
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* DOKUMENTASI PENYALURAN */}
                <section style={{ marginBottom: 42 }}>
                    <div style={{ marginBottom: 18 }}>
                        <h2
                            style={{
                                margin: '0 0 7px',
                                color: '#243b30',
                                fontSize: 21,
                            }}
                        >
                            Dokumentasi Penyaluran
                        </h2>

                        <p
                            className="muted"
                            style={{
                                margin: 0,
                                lineHeight: 1.6,
                            }}
                        >
                            Lihat laporan kegiatan, rincian biaya, dan
                            dokumentasi penyaluran yang telah disetujui
                            serta dipublikasikan oleh Superadmin.
                        </p>
                    </div>

                    {reports.length > 0 ? (
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns:
                                    'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                                gap: 20,
                                alignItems: 'start',
                            }}
                        >
                            {reports.map((report) => (
                                <ReportCard
                                    key={report.id}
                                    report={report}
                                />
                            ))}
                        </div>
                    ) : (
                        <div
                            className="card"
                            style={{
                                padding: 40,
                                textAlign: 'center',
                                borderRadius: 16,
                            }}
                        >
                            <div
                                style={{
                                    fontSize: 38,
                                    marginBottom: 12,
                                }}
                            >
                                📄
                            </div>

                            <h3 style={{ color: '#243b30' }}>
                                Belum ada laporan yang dipublikasikan
                            </h3>

                            <p className="muted">
                                Laporan penyaluran yang telah disetujui
                                dan dipublikasikan akan tampil di sini.
                            </p>
                        </div>
                    )}
                </section>

                {/* PENGELUARAN TAMBAHAN */}
                <section>
                    <div style={{ marginBottom: 17 }}>
                        <h2
                            style={{
                                margin: '0 0 7px',
                                color: '#243b30',
                                fontSize: 21,
                            }}
                        >
                            Pengeluaran Tambahan
                        </h2>

                        <p className="muted" style={{ margin: 0 }}>
                            Rincian pengeluaran di luar biaya utama kegiatan
                            yang telah disetujui Superadmin.
                        </p>
                    </div>

                    <div
                        className="card"
                        style={{
                            padding: 20,
                            borderRadius: 16,
                            border: '1px solid #e8eee9',
                            boxShadow:
                                '0 6px 22px rgba(25,70,45,0.045)',
                        }}
                    >
                        <ExpenseList expenses={additionalExpenses} />
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
