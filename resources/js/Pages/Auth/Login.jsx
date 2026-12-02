
import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function Login({ redirect = '' }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
        redirect: redirect,
    });

    function submit(e) {
        e.preventDefault();
        post('/login');
    }

    return (
        <PublicLayout>
            <Head title="Masuk - Sedekah Berkah" />

            <main style={styles.page}>
                <form onSubmit={submit} style={styles.card}>
                    <div style={styles.icon}>♥</div>

                    <h1 style={styles.title}>Sedekah Berkah</h1>
                    <p style={styles.subtitle}>Masuk ke akun Anda</p>

                    <div style={styles.field}>
                        <label style={styles.label}>Email</label>
                        <input
                            style={styles.input}
                            type="email"
                            placeholder="Masukkan email Anda"
                            value={data.email}
                            onChange={e => setData('email', e.target.value)}
                            required
                        />
                        {errors.email && (
                            <p style={styles.error}>{errors.email}</p>
                        )}
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Password</label>
                        <input
                            style={styles.input}
                            type="password"
                            placeholder="Masukkan password"
                            value={data.password}
                            onChange={e => setData('password', e.target.value)}
                            required
                        />
                        {errors.password && (
                            <p style={styles.error}>{errors.password}</p>
                        )}
                    </div>

                    <label style={{
                        display: 'inline-flex',
                        width: 'fit-content',
                        alignSelf: 'flex-start',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        gap: 9,
                        margin: '5px 0 8px',
                        color: '#465047',
                        fontSize: 13,
                        cursor: 'pointer',
                    }}>
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={e => setData('remember', e.target.checked)}
                            style={{
                                width: 16,
                                height: 16,
                                margin: 0,
                                flexShrink: 0,
                                accentColor: '#176b45',
                            }}
                        />
                        <span>Ingat saya</span>
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        style={{
                            ...styles.button,
                            opacity: processing ? 0.7 : 1,
                        }}
                    >
                        {processing ? 'Memproses...' : 'Masuk'}
                    </button>

                    <div style={styles.registerBox}>
                        <span>Belum punya akun?</span>
                        <Link href="/daftar" style={styles.registerLink}>
                            Daftar sekarang
                        </Link>
                    </div>

                </form>
            </main>
        </PublicLayout>
    );
}

const styles = {
    page: {
        minHeight: '65vh',
        display: 'grid',
        placeItems: 'center',
        background: '#f5f8f4',
        padding: '45px 20px',
        boxSizing: 'border-box',
    },
    card: {
        width: '100%',
        maxWidth: 420,
        boxSizing: 'border-box',
        background: '#ffffff',
        padding: '34px 30px',
        borderRadius: 20,
        border: '1px solid #e7ece5',
        boxShadow: '0 10px 35px rgba(25, 70, 45, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: 15,
    },
    icon: {
        width: 48,
        height: 48,
        display: 'grid',
        placeItems: 'center',
        margin: '0 auto',
        borderRadius: 15,
        background: '#e7f3e9',
        color: '#176b45',
        fontSize: 23,
    },
    title: {
        color: '#176b45',
        textAlign: 'center',
        fontSize: 25,
        margin: '0',
    },
    subtitle: {
        textAlign: 'center',
        color: '#778278',
        margin: '0 0 12px',
        fontSize: 14,
    },
    field: {
        display: 'flex',
        flexDirection: 'column',
        gap: 7,
    },
    label: {
        color: '#34483a',
        fontSize: 13,
        fontWeight: 650,
    },
    input: {
        width: '100%',
        boxSizing: 'border-box',
        padding: '13px 14px',
        border: '1px solid #dce5dc',
        borderRadius: 10,
        fontSize: 14,
        outlineColor: '#176b45',
        background: '#ffffff',
    },
    remember: {
        display: 'flex',
        gap: 9,
        alignItems: 'center',
        color: '#59665c',
        fontSize: 13,
        margin: '2px 0',
    },
    button: {
        width: '100%',
        border: 0,
        padding: 14,
        borderRadius: 10,
        background: '#176b45',
        color: '#ffffff',
        fontWeight: 700,
        fontSize: 15,
        cursor: 'pointer',
    },
    registerBox: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 7,
        color: '#59665c',
        fontSize: 13,
        textAlign: 'center',
    },
    registerLink: {
        color: '#176b45',
        fontWeight: 750,
        textDecoration: 'none',
        padding: '5px 9px',
        borderRadius: 7,
        background: '#dcefe0',
    },
    back: {
        textAlign: 'center',
        color: '#718076',
        fontSize: 13,
        textDecoration: 'none',
        marginTop: 2,
    },
    error: {
        color: '#dc2626',
        margin: 0,
        fontSize: 12,
    },
};
