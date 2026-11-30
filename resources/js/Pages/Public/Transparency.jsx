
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

const summaryItems = (summary) => [
    {
        label: 'Dana terkumpul',
        value: rupiah(summary.donationTotal),
        icon: '💰',
    },
    {
        label: 'Dana disalurkan',
        value: rupiah(summary.distributedTotal),
        icon: '🤲',
    },
    {
        label: 'Penerima manfaat',
        value: `${Number(summary.beneficiaryTotal || 0).toLocaleString('id-ID')} orang`,
        icon: '👥',
    },
    {
        label: 'Biaya tambahan',
        value: rupiah(summary.additionalExpenseTotal),
        icon: '📋',
    },
    {
        label: 'Total penggunaan dana',
        value: rupiah(summary.totalUse),
        icon: '📊',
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
                <div style={{ marginBottom: 28 }}>
                    <span
                        style={{
                            display: 'inline-block',
                            color: '#087747',
                            background: '#e9f6ee',
                            padding: '7px 13px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 12,
                        }}
                    >
                        TRANSPARANSI SEDEKAH BERKAH
                    </span>

                    <h1
                        style={{
                            color: '#193b2b',
                            fontSize: 'clamp(26px, 4vw, 34px)',
                            margin: '0 0 9px',
                            fontWeight: 750,
                        }}
                    >
                        Laporan Transparansi
                    </h1>

                    <p
                        className="muted"
                        style={{
                            margin: 0,
                            maxWidth: 700,
                            lineHeight: 1.7,
                        }}
                    >
                        Pantau dana yang terkumpul, penyaluran bantuan,
                        serta dokumentasi kegiatan Sedekah Berkah secara
                        terbuka dan transparan.
                    </p>
                </div>

                <section style={{ marginBottom: 42 }}>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            marginBottom: 17,
                        }}
                    >
                        <span style={{ fontSize: 21 }}>📊</span>
                        <h2
                            style={{
                                margin: 0,
                                fontSize: 20,
                                color: '#243b30',
                            }}
                        >
                            Ringkasan Dana
                        </h2>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns:
                                'repeat(auto-fit, minmax(195px, 1fr))',
                            gap: 16,
                        }}
                    >
                        {summaryItems(summary).map((item) => (
                            <div
                                key={item.label}
                                style={{
                                    padding: 20,
                                    borderRadius: 16,
                                    border: '1px solid #e8eee9',
                                    background:
                                        'linear-gradient(145deg, #ffffff, #f7fbf8)',
                                    boxShadow:
                                        '0 6px 22px rgba(25, 70, 45, 0.045)',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 10,
                                        marginBottom: 13,
                                    }}
                                >
                                    <span
                                        style={{
                                            width: 38,
                                            height: 38,
                                            display: 'grid',
                                            placeItems: 'center',
                                            borderRadius: 12,
                                            background: '#e9f6ee',
                                            fontSize: 19,
                                        }}
                                    >
                                        {item.icon}
                                    </span>

                                    <span
                                        style={{
                                            color: '#718078',
                                            fontSize: 13,
                                        }}
                                    >
                                        {item.label}
                                    </span>
                                </div>

                                <strong
                                    style={{
                                        display: 'block',
                                        color: '#193b2b',
                                        fontSize: 20,
                                        lineHeight: 1.4,
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {item.value}
                                </strong>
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
