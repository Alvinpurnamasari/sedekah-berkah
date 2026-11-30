
import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

const rupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value || 0);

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

function ExpenseList({ expenses }) {
    if (!expenses?.length) {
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
                            {expense.expense_category}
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

function DocumentGallery({ documents }) {
    if (!documents?.length) return null;

    return (
        <div style={{ marginTop: 24 }}>
            <h4
                style={{
                    fontSize: 15,
                    color: '#243b30',
                    marginBottom: 12,
                }}
            >
                Dokumentasi kegiatan
            </h4>

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns:
                        'repeat(auto-fill, minmax(145px, 1fr))',
                    gap: 12,
                }}
            >
                {documents.map((document) => (
                    <a
                        key={document.id}
                        href={`/storage/${document.file_path}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                            display: 'block',
                            color: 'inherit',
                            textDecoration: 'none',
                        }}
                    >
                        <img
                            src={`/storage/${document.file_path}`}
                            alt={
                                document.caption ||
                                'Dokumentasi penyaluran'
                            }
                            loading="lazy"
                            style={{
                                width: '100%',
                                height: 150,
                                objectFit: 'cover',
                                borderRadius: 12,
                                background: '#f2f5f2',
                                border: '1px solid #edf1ee',
                            }}
                        />

                        <span
                            style={{
                                display: 'block',
                                fontSize: 12,
                                color: '#718078',
                                marginTop: 7,
                            }}
                        >
                            {document.caption || 'Dokumentasi kegiatan'}
                        </span>
                    </a>
                ))}
            </div>
        </div>
    );
}

function ReportCard({ report }) {
    return (
        <article
            className="card"
            style={{
                padding: 22,
                border: '1px solid #e8eee9',
                borderRadius: 18,
                boxShadow: '0 8px 28px rgba(25, 70, 45, 0.06)',
                background: '#fff',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    marginBottom: 16,
                }}
            >
                <div>
                    <span
                        style={{
                            display: 'inline-block',
                            fontSize: 11,
                            fontWeight: 700,
                            color: '#087747',
                            background: '#e9f6ee',
                            borderRadius: 20,
                            padding: '5px 10px',
                            marginBottom: 10,
                        }}
                    >
                        Laporan penyaluran
                    </span>

                    <h3
                        style={{
                            margin: 0,
                            color: '#243b30',
                            fontSize: 19,
                            lineHeight: 1.4,
                        }}
                    >
                        {report.title}
                    </h3>

                    <p
                        style={{
                            margin: '6px 0 0',
                            color: '#819087',
                            fontSize: 13,
                        }}
                    >
                        {report.campaign_title || 'Program'} ·{' '}
                        {report.location}
                    </p>
                </div>

                <span style={{ fontSize: 25 }}>🤲</span>
            </div>

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns:
                        'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: 10,
                    marginBottom: 20,
                }}
            >
                <div
                    style={{
                        background: '#f6f9f6',
                        borderRadius: 12,
                        padding: 13,
                    }}
                >
                    <span style={{ color: '#819087', fontSize: 12 }}>
                        Tanggal kegiatan
                    </span>
                    <strong
                        style={{
                            display: 'block',
                            marginTop: 5,
                            color: '#243b30',
                            fontSize: 13,
                        }}
                    >
                        {dateFormat(report.distribution_date)}
                    </strong>
                </div>

                <div
                    style={{
                        background: '#f0f8f3',
                        borderRadius: 12,
                        padding: 13,
                    }}
                >
                    <span style={{ color: '#718078', fontSize: 12 }}>
                        Biaya utama
                    </span>
                    <strong
                        style={{
                            display: 'block',
                            marginTop: 5,
                            color: '#087747',
                            fontSize: 14,
                        }}
                    >
                        {rupiah(report.total_cost)}
                    </strong>
                </div>

                <div
                    style={{
                        background: '#f6f9f6',
                        borderRadius: 12,
                        padding: 13,
                    }}
                >
                    <span style={{ color: '#819087', fontSize: 12 }}>
                        Penerima manfaat
                    </span>
                    <strong
                        style={{
                            display: 'block',
                            marginTop: 5,
                            color: '#243b30',
                            fontSize: 14,
                        }}
                    >
                        {Number(report.actual_quantity || 0).toLocaleString('id-ID')} orang
                    </strong>
                </div>
            </div>

            <div
                style={{
                    borderTop: '1px solid #edf1ee',
                    paddingTop: 17,
                }}
            >
                <h4
                    style={{
                        margin: '0 0 5px',
                        color: '#243b30',
                        fontSize: 15,
                    }}
                >
                    Rincian biaya kegiatan
                </h4>

                <ExpenseList expenses={report.expenses} />
            </div>

            <DocumentGallery documents={report.documents} />
        </article>
    );
}

export default function Transparency({
    summary,
    reports,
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
                <div
    style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '38px 32px',
        marginBottom: 32,
        borderRadius: 22,
        background: 'linear-gradient(120deg, #103d2b, #087747)',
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
        Transparansi pengelolaan dana sedekah, laporan penyaluran,
        serta dokumentasi kegiatan untuk memastikan setiap amanah
        tersampaikan dengan baik.
    </p>
</div>

<section style={{ marginBottom: 42 }}>
    <div
        style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 18,
        }}
    >
        <div>
            <h2
                style={{
                    margin: '0 0 6px',
                    color: '#193b2b',
                    fontSize: 21,
                    fontWeight: 750,
                }}
            >
                Ringkasan Keuangan
            </h2>

            <p
                className="muted"
                style={{ margin: 0, fontSize: 13 }}
            >
                Ikhtisar dana dan hasil penyaluran yang telah tercatat.
            </p>
        </div>
    </div>

    <div
        style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: 16,
        }}
    >
        {summaryItems(summary).map((item) => (
            <div
                key={item.label}
                style={{
                    padding: 21,
                    borderRadius: 17,
                    border: '1px solid #e8eee9',
                    background: '#fff',
                    boxShadow: '0 5px 22px rgba(25,70,45,0.05)',
                    minWidth: 0,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 11,
                        marginBottom: 19,
                    }}
                >
                    <div
                        style={{
                            width: 43,
                            height: 43,
                            flexShrink: 0,
                            display: 'grid',
                            placeItems: 'center',
                            borderRadius: 13,
                            background: item.background,
                            fontSize: 21,
                        }}
                    >
                        {item.icon}
                    </div>

                    <span
                        style={{
                            color: '#66776d',
                            fontSize: 13,
                            fontWeight: 600,
                        }}
                    >
                        {item.label}
                    </span>
                </div>

                <strong
                    style={{
                        display: 'block',
                        color: item.color,
                        fontSize: 'clamp(18px, 2vw, 23px)',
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
                        lineHeight: 1.5,
                    }}
                >
                    {item.description}
                </p>
            </div>
        ))}
    </div>
</section>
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
                            style={{ margin: 0, lineHeight: 1.6 }}
                        >
                            Lihat laporan kegiatan, rincian biaya, dan
                            dokumentasi penyaluran yang telah disetujui
                            serta dipublikasikan oleh Superadmin.
                        </p>
                    </div>

                    {reports?.length > 0 ? (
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
                            <div style={{ fontSize: 38, marginBottom: 12 }}>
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
                                '0 6px 22px rgba(25, 70, 45, 0.045)',
                        }}
                    >
                        <ExpenseList expenses={additionalExpenses} />
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
