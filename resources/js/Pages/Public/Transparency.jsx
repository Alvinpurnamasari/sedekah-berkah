
import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

const rupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

const numberFormat = (value) =>
    Number(value || 0).toLocaleString('id-ID');

const dateFormat = (value) => {
    if (!value) return '-';

    return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};

const monthFormat = (value) => {
    const [year, month] = value.split('-');

    return new Date(Number(year), Number(month) - 1, 1)
        .toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric',
        });
};

const cardStyle = {
    background: '#fff',
    border: '1px solid #e8e7dc',
    borderRadius: 20,
    boxShadow: '0 5px 18px rgba(35, 55, 40, 0.045)',
};

function SummaryCards({ summary = {} }) {
    const items = [
        {
            label: 'Dana terkumpul',
            value: rupiah(summary.donationTotal),
        },
        {
            label: 'Dana disalurkan',
            value: rupiah(summary.distributedTotal),
        },
        {
            label: 'Penerima manfaat',
            value: `${numberFormat(summary.beneficiaryTotal)} orang`,
        },
    ];

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
            gap: 13,
            marginBottom: 20,
        }}>
            {items.map((item) => (
                <div key={item.label} style={{
                    ...cardStyle,
                    padding: '19px 18px',
                    minWidth: 0,
                }}>
                    <p style={{
                        margin: '0 0 8px',
                        color: '#788078',
                        fontSize: 12,
                    }}>
                        {item.label}
                    </p>

                    <strong style={{
                        display: 'block',
                        color: '#17633f',
                        fontSize: 'clamp(17px, 2vw, 22px)',
                        lineHeight: 1.4,
                        overflowWrap: 'anywhere',
                    }}>
                        {item.value}
                    </strong>
                </div>
            ))}
        </div>
    );
}

function MonthlyComparison({ data = [] }) {
    if (!data.length) {
        return (
            <div style={{ ...cardStyle, padding: 22 }}>
                <h3 style={sectionTitle}>Dana masuk vs disalurkan</h3>
                <p className="muted">Belum ada data transaksi bulanan.</p>
            </div>
        );
    }

    const maxValue = Math.max(
        ...data.flatMap((item) => [
            Number(item.donations) || 0,
            Number(item.distributions) || 0,
        ]),
        1
    );

    return (
        <div style={{ ...cardStyle, padding: 22, minWidth: 0 }}>
            <h3 style={sectionTitle}>Dana masuk vs disalurkan</h3>
            <p style={subTitle}>Perbandingan berdasarkan bulan (rupiah).</p>

            <div style={{
                display: 'flex',
                gap: 18,
                flexWrap: 'wrap',
                margin: '20px 0',
            }}>
                <span style={{ fontSize: 12, color: '#176b45' }}>
                    ● Dana masuk
                </span>
                <span style={{ fontSize: 12, color: '#d2a34d' }}>
                    ● Dana disalurkan
                </span>
            </div>

            {data.map((item) => (
                <div key={item.month} style={{ marginBottom: 21 }}>
                    <strong style={{
                        display: 'block',
                        color: '#37463c',
                        fontSize: 13,
                        marginBottom: 12,
                    }}>
                        {monthFormat(item.month)}
                    </strong>

                    {[
                        {
                            label: 'Masuk',
                            value: Number(item.donations) || 0,
                            color: '#176b45',
                        },
                        {
                            label: 'Disalurkan',
                            value: Number(item.distributions) || 0,
                            color: '#d2a34d',
                        },
                    ].map((bar) => (
                        <div key={bar.label} style={{
                            display: 'grid',
                            gridTemplateColumns: '75px minmax(0, 1fr)',
                            gap: 9,
                            alignItems: 'center',
                            marginBottom: 10,
                        }}>
                            <span style={{
                                fontSize: 12,
                                color: '#7d877e',
                            }}>
                                {bar.label}
                            </span>

                            <div style={{
                                height: 10,
                                background: '#edf1e9',
                                borderRadius: 20,
                                overflow: 'hidden',
                            }}>
                                <div style={{
                                    width: `${(bar.value / maxValue) * 100}%`,
                                    height: '100%',
                                    background: bar.color,
                                    borderRadius: 20,
                                    minWidth: bar.value > 0 ? 3 : 0,
                                }} />
                            </div>

                            <strong style={{
                                gridColumn: '2',
                                fontSize: 12,
                                color: '#34483a',
                            }}>
                                {rupiah(bar.value)}
                            </strong>
                        </div>
                    ))}
                </div>
            ))}

            <div style={{
                padding: 12,
                borderRadius: 12,
                background: '#f6f7ef',
                color: '#7b847b',
                fontSize: 11,
                lineHeight: 1.6,
            }}>
                Menampilkan {data.length} periode dengan transaksi tercatat.
                Angka merupakan catatan dana masuk dan penyaluran,
                bukan saldo kas atau rekening.
            </div>
        </div>
    );
}

function ExpenseCategoryChart({ data = [] }) {
    if (!data.length) {
        return (
            <div style={{ ...cardStyle, padding: 22 }}>
                <h3 style={sectionTitle}>Rincian penggunaan dana</h3>
                <p className="muted">Belum ada pengeluaran yang tercatat.</p>
            </div>
        );
    }

    const maxValue = Math.max(
        ...data.map((item) => Number(item.total) || 0),
        1
    );

    return (
        <div style={{ ...cardStyle, padding: 22, minWidth: 0 }}>
            <h3 style={sectionTitle}>Rincian penggunaan dana</h3>
            <p style={subTitle}>Pengeluaran yang telah disetujui.</p>

            <div style={{ marginTop: 23 }}>
                {data.map((item) => (
                    <div key={item.category} style={{ marginBottom: 20 }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 8,
                            marginBottom: 8,
                        }}>
                            <strong style={{
                                color: '#465047',
                                fontSize: 13,
                            }}>
                                {item.category}
                            </strong>

                            <strong style={{
                                color: '#17633f',
                                fontSize: 13,
                            }}>
                                {rupiah(item.total)}
                            </strong>
                        </div>

                        <div style={{
                            height: 8,
                            borderRadius: 20,
                            background: '#e7eee7',
                            overflow: 'hidden',
                        }}>
                            <div style={{
                                width: `${(Number(item.total) / maxValue) * 100}%`,
                                height: '100%',
                                background: '#176b45',
                                borderRadius: 20,
                            }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DocumentGallery({ documents = [] }) {
    if (!documents.length) return null;

    return (
        <div style={{
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            marginTop: 16,
        }}>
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
                            width: 150,
                            maxWidth: '100%',
                            textDecoration: 'none',
                            color: 'inherit',
                            border: '1px solid #e8e9df',
                            borderRadius: 14,
                            overflow: 'hidden',
                            background: '#fff',
                        }}
                    >
                        {isVideo ? (
                            <div style={{
                                height: 105,
                                display: 'grid',
                                placeItems: 'center',
                                background: '#174b35',
                                color: '#fff',
                                fontSize: 30,
                            }}>
                                ▶
                            </div>
                        ) : (
                            <img
                                src={`/dokumentasi/${document.id}`}
                                alt={document.caption || 'Dokumentasi penyaluran'}
                                loading="lazy"
                                style={{
                                    display: 'block',
                                    width: '100%',
                                    height: 105,
                                    objectFit: 'cover',
                                    background: '#f2f3eb',
                                }}
                            />
                        )}

                        <div style={{ padding: 10 }}>
                            <strong style={{
                                display: 'block',
                                fontSize: 11,
                                color: '#34483a',
                                lineHeight: 1.5,
                            }}>
                                {document.caption || 'Dokumentasi kegiatan'}
                            </strong>

                            <span style={{
                                display: 'block',
                                marginTop: 5,
                                color: '#176b45',
                                fontSize: 10,
                            }}>
                                {isVideo ? 'Lihat video →' : 'Lihat foto →'}
                            </span>
                        </div>
                    </a>
                );
            })}
        </div>
    );
}

function ReportCard({ report }) {
    const firstDocument = report.documents?.[0];
    const isVideo = firstDocument?.file_type === 'video';

    return (
        <article style={{
            ...cardStyle,
            padding: 14,
            display: 'flex',
            gap: 14,
            minWidth: 0,
            alignItems: 'flex-start',
        }}>
            {firstDocument ? (
                <a
                    href={`/dokumentasi/${firstDocument.id}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                        display: 'block',
                        width: 86,
                        height: 86,
                        flexShrink: 0,
                        borderRadius: 13,
                        overflow: 'hidden',
                        background: '#edf2e9',
                    }}
                >
                    {isVideo ? (
                        <div style={{
                            width: '100%',
                            height: '100%',
                            display: 'grid',
                            placeItems: 'center',
                            background: '#174b35',
                            color: '#fff',
                            fontSize: 25,
                        }}>
                            ▶
                        </div>
                    ) : (
                        <img
                            src={`/dokumentasi/${firstDocument.id}`}
                            alt={firstDocument.caption || report.title}
                            loading="lazy"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                            }}
                        />
                    )}
                </a>
            ) : (
                <div style={{
                    width: 86,
                    height: 86,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 13,
                    background: '#eaf2e9',
                    fontSize: 28,
                }}>
                    🤲
                </div>
            )}

            <div style={{ minWidth: 0, flex: 1 }}>
                <h3 style={{
                    margin: '1px 0 5px',
                    color: '#263b2e',
                    fontSize: 14,
                    lineHeight: 1.5,
                    fontWeight: 750,
                    overflowWrap: 'anywhere',
                }}>
                    {report.title}
                </h3>

                <p style={{
                    margin: '0 0 9px',
                    color: '#818980',
                    fontSize: 11,
                }}>
                    {numberFormat(report.actual_quantity)} penerima
                    {' · '}
                    {dateFormat(report.distribution_date)}
                </p>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    gap: '5px 8px',
                    alignItems: 'center',
                    fontSize: 11,
                }}>
                    <span style={{ color: '#858c83' }}>Dana disalurkan</span>
                    <strong style={{ color: '#17633f' }}>
                        {rupiah(report.total_cost)}
                    </strong>

                    <span style={{ color: '#858c83' }}>Lokasi</span>
                    <strong style={{
                        color: '#465047',
                        textAlign: 'right',
                        overflowWrap: 'anywhere',
                    }}>
                        {report.location || '-'}
                    </strong>
                </div>

                {report.documents?.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                        <button
                            type="button"
                            onClick={(event) => {
                                const gallery = event.currentTarget.nextElementSibling;
                                gallery.hidden = !gallery.hidden;
                            }}
                            style={{
                                border: 0,
                                padding: 0,
                                background: 'none',
                                color: '#176b45',
                                fontSize: 11,
                                fontWeight: 650,
                                cursor: 'pointer',
                            }}
                        >
                            Lihat {report.documents.length} dokumentasi
                        </button>

                        <div hidden>
                            <DocumentGallery documents={report.documents} />
                        </div>
                    </div>
                )}
            </div>
        </article>
    );
}

function ExpenseList({ expenses = [] }) {
    if (!expenses.length) {
        return (
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                Belum ada rincian pengeluaran.
            </p>
        );
    }

    return (
        <div>
            {expenses.map((expense) => (
                <div key={expense.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 14,
                    padding: '13px 0',
                    borderBottom: '1px solid #edf0e9',
                }}>
                    <div style={{ minWidth: 0 }}>
                        <strong style={{
                            display: 'block',
                            color: '#35463a',
                            fontSize: 13,
                        }}>
                            {expense.expense_category || 'Pengeluaran'}
                        </strong>
                        <span style={{
                            display: 'block',
                            marginTop: 4,
                            color: '#899087',
                            fontSize: 11,
                        }}>
                            {expense.description || '-'}
                        </span>
                    </div>

                    <strong style={{
                        color: '#17633f',
                        fontSize: 13,
                        whiteSpace: 'nowrap',
                    }}>
                        {rupiah(expense.amount)}
                    </strong>
                </div>
            ))}
        </div>
    );
}

const sectionTitle = {
    margin: 0,
    color: '#202c24',
    fontSize: 15,
    fontWeight: 750,
};

const subTitle = {
    margin: '7px 0 0',
    color: '#858c83',
    fontSize: 12,
    lineHeight: 1.6,
};

export default function Transparency({
    summary = {},
    reports = [],
    additionalExpenses = [],
}) {
    return (
        <PublicLayout>
            <Head title="Laporan Transparansi" />

            <main style={{
                background: '#ffffff',
                minHeight: '100vh',
                padding: '46px 20px 70px',
            }}>
                <div style={{
                    maxWidth: 1240,
                    margin: '0 auto',
                }}>
                    {/* Judul halaman */}
                    <div style={{ marginBottom: 26 }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            flexWrap: 'wrap',
                        }}>
                            <h1 style={{
                                margin: 0,
                                color: '#1e2d23',
                                fontSize: 'clamp(26px, 4vw, 34px)',
                                fontWeight: 800,
                                letterSpacing: '-0.8px',
                            }}>
                                Laporan Transparansi
                            </h1>

                            <span style={{
                                padding: '5px 10px',
                                borderRadius: 20,
                                background: '#f1ead5',
                                color: '#856d36',
                                fontSize: 10,
                                fontWeight: 700,
                            }}>
                                SEDEKAH BERKAH
                            </span>
                        </div>

                        <p style={{
                            margin: '8px 0 0',
                            color: '#7c8178',
                            fontSize: 14,
                        }}>
                            Informasi dana terkumpul, penyaluran, dan
                            dokumentasi kegiatan yang telah dipublikasikan.
                        </p>
                    </div>

                    {/* Ringkasan dana */}
                    <SummaryCards summary={summary} />

                    {/* Grafik */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                        gap: 18,
                        marginBottom: 34,
                        alignItems: 'stretch',
                    }}>
                        <MonthlyComparison
                            data={summary.monthlyComparison || []}
                        />

                        <ExpenseCategoryChart
                            data={summary.expenseCategories || []}
                        />
                    </div>

                    {/* Daftar laporan */}
                    <section style={{ marginBottom: 34 }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 12,
                            marginBottom: 17,
                        }}>
                            <h2 style={{
                                margin: 0,
                                color: '#202c24',
                                fontSize: 20,
                                fontWeight: 750,
                            }}>
                                Laporan Penyaluran
                            </h2>

                            <span style={{
                                padding: '8px 13px',
                                border: '1px solid #e4e4d9',
                                borderRadius: 20,
                                background: '#fff',
                                color: '#59665c',
                                fontSize: 12,
                            }}>
                                {reports.length} laporan dipublikasikan
                            </span>
                        </div>

                        {reports.length > 0 ? (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 520px), 1fr))',
                                gap: 14,
                                alignItems: 'start',
                            }}>
                                {reports.map((report) => (
                                    <ReportCard
                                        key={report.id}
                                        report={report}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div style={{
                                ...cardStyle,
                                padding: 35,
                                textAlign: 'center',
                            }}>
                                <div style={{ fontSize: 35 }}>📄</div>
                                <h3 style={{
                                    color: '#34483a',
                                    fontSize: 16,
                                }}>
                                    Belum ada laporan penyaluran
                                </h3>
                                <p className="muted" style={{ fontSize: 13 }}>
                                    Laporan yang sudah disetujui dan
                                    dipublikasikan akan tampil di sini.
                                </p>
                            </div>
                        )}
                    </section>

                </div>
            </main>
        </PublicLayout>
    );
}
