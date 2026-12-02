
import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    function submit(e) {
        e.preventDefault();
        post('/daftar');
    }

    const inputStyle = {
        width: '100%',
        boxSizing: 'border-box',
        padding: '13px 14px',
        border: '1px solid #dce5dc',
        borderRadius: 10,
        marginTop: 7,
        fontSize: 14,
        outlineColor: '#176b45',
        background: '#ffffff',
    };

    return (
        <PublicLayout>
            <Head title="Daftar - Sedekah Berkah" />

            <main style={{
                minHeight: '65vh',
                display: 'grid',
                placeItems: 'center',
                background: '#f5f8f4',
                padding: '45px 20px',
                boxSizing: 'border-box',
            }}>
                <form onSubmit={submit} style={{
                    width: '100%',
                    maxWidth: 460,
                    boxSizing: 'border-box',
                    background: '#ffffff',
                    padding: '32px 30px',
                    borderRadius: 20,
                    border: '1px solid #e7ece5',
                    boxShadow: '0 10px 35px rgba(25, 70, 45, 0.08)',
                }}>
                    <div style={{
                        width: 48,
                        height: 48,
                        display: 'grid',
                        placeItems: 'center',
                        margin: '0 auto 14px',
                        borderRadius: 15,
                        background: '#e7f3e9',
                        color: '#176b45',
                        fontSize: 23,
                    }}>
                        ♥
                    </div>

                    <h1 style={{
                        color: '#176b45',
                        textAlign: 'center',
                        fontSize: 23,
                        margin: '0 0 8px',
                    }}>
                        Bergabung dengan Sedekah Berkah
                    </h1>

                    <p style={{
                        textAlign: 'center',
                        color: '#778278',
                        fontSize: 13,
                        lineHeight: 1.6,
                        margin: '0 0 25px',
                    }}>
                        Buat akun untuk melihat riwayat dan perkembangan sedekah Anda.
                    </p>

                    {[
                        ['name', 'Nama lengkap', 'text'],
                        ['email', 'Email', 'email'],
                        ['phone', 'Nomor telepon', 'tel'],
                        ['password', 'Password', 'password'],
                        ['password_confirmation', 'Ulangi password', 'password'],
                    ].map(([key, label, type]) => (
                        <div key={key} style={{ marginBottom: 16 }}>
                            <label style={{
                                display: 'block',
                                color: '#34483a',
                                fontSize: 13,
                                fontWeight: 650,
                            }}>
                                {label}
                            </label>

                            <input
                                style={inputStyle}
                                type={type}
                                placeholder={`Masukkan ${label.toLowerCase()}`}
                                value={data[key]}
                                onChange={e => setData(key, e.target.value)}
                                required={key !== 'phone'}
                            />

                            {errors[key] && (
                                <p style={{
                                    color: '#dc2626',
                                    fontSize: 12,
                                    margin: '5px 0 0',
                                }}>
                                    {errors[key]}
                                </p>
                            )}
                        </div>
                    ))}

                    <button
                        type="submit"
                        disabled={processing}
                        style={{
                            width: '100%',
                            padding: 14,
                            border: 0,
                            borderRadius: 10,
                            background: '#176b45',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: 15,
                            cursor: 'pointer',
                            opacity: processing ? 0.7 : 1,
                            marginTop: 5,
                        }}
                    >
                        {processing ? 'Memproses...' : 'Buat Akun'}
                    </button>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 7,
                        marginTop: 18,
                        color: '#59665c',
                        fontSize: 13,
                        textAlign: 'center',
                    }}>
                        <span>Sudah punya akun?</span>
                        <Link href="/login" style={{
                            color: '#176b45',
                            fontWeight: 750,
                            textDecoration: 'none',
                            padding: '5px 9px',
                            borderRadius: 7,
                            background: '#dcefe0',
                        }}>
                            Masuk sekarang
                        </Link>
                    </div>

            
                </form>
            </main>
        </PublicLayout>
    );
}
