import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Components/AdminLayout';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import { UserRound, LockKeyhole, Save } from 'lucide-react';

export default function Edit({ user, role }) {
    const { flash = {} } = usePage().props;

    const profileForm = useForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function updateProfile(e) {
        e.preventDefault();

        profileForm.put(`/${role}/profil`, {
            preserveScroll: true,
        });
    }

    function updatePassword(e) {
        e.preventDefault();

        passwordForm.put(`/${role}/profil/password`, {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    }

    const content = (
        <>
            <Head title="Profil Saya - Sedekah Berkah" />

            <div style={{
                maxWidth: '850px',
                margin: '25px auto',
                padding: '0 20px',
            }}>
                <div style={{ marginBottom: 24 }}>
                    <h2 style={{ color: '#145c43', marginBottom: 6 }}>
                        Pengaturan Profil
                    </h2>
                    <p style={{ color: '#718096' }}>
                        Kelola informasi akun dan keamanan Anda.
                    </p>
                </div>

                {(flash.success || flash.error) && (
                    <div style={{
                        padding: 14,
                        marginBottom: 20,
                        borderRadius: 8,
                        background: flash.error ? '#fef2f2' : '#ecfdf5',
                        color: flash.error ? '#b91c1c' : '#047857',
                    }}>
                        {flash.error || flash.success}
                    </div>
                )}

                {/* INFORMASI PROFIL */}
                <section style={panelStyle}>
                    <div style={headingStyle}>
                        <UserRound color="#16734f" size={23} />
                        <div>
                            <h3 style={titleStyle}>Informasi Pribadi</h3>
                            <p style={descriptionStyle}>
                                Perbarui informasi akun Anda.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={updateProfile}>
                        <Field
                            label="Nama Lengkap"
                            value={profileForm.data.name}
                            onChange={value => profileForm.setData('name', value)}
                            error={profileForm.errors.name}
                        />

                        <Field
                            label="Email"
                            type="email"
                            value={profileForm.data.email}
                            onChange={value => profileForm.setData('email', value)}
                            error={profileForm.errors.email}
                        />

                        <Field
                            label="Nomor Telepon"
                            value={profileForm.data.phone}
                            onChange={value => profileForm.setData('phone', value)}
                            error={profileForm.errors.phone}
                        />

                        <button
                            type="submit"
                            disabled={profileForm.processing}
                            style={buttonStyle}
                        >
                            <Save size={17} />
                            {profileForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </form>
                </section>

                {/* KEAMANAN AKUN */}
                <section style={panelStyle}>
                    <div style={headingStyle}>
                        <LockKeyhole color="#16734f" size={23} />
                        <div>
                            <h3 style={titleStyle}>Keamanan Akun</h3>
                            <p style={descriptionStyle}>
                                Ubah password untuk menjaga keamanan akun.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={updatePassword}>
                        <Field
                            label="Password Saat Ini"
                            type="password"
                            value={passwordForm.data.current_password}
                            onChange={value => passwordForm.setData('current_password', value)}
                            error={passwordForm.errors.current_password}
                        />

                        <Field
                            label="Password Baru"
                            type="password"
                            value={passwordForm.data.password}
                            onChange={value => passwordForm.setData('password', value)}
                            error={passwordForm.errors.password}
                        />

                        <Field
                            label="Konfirmasi Password Baru"
                            type="password"
                            value={passwordForm.data.password_confirmation}
                            onChange={value => passwordForm.setData('password_confirmation', value)}
                            error={passwordForm.errors.password_confirmation}
                        />

                        <button
                            type="submit"
                            disabled={passwordForm.processing}
                            style={buttonStyle}
                        >
                            <LockKeyhole size={17} />
                            {passwordForm.processing ? 'Memproses...' : 'Ubah Password'}
                        </button>
                    </form>
                </section>
            </div>
        </>
    );

    return role === 'admin' ? (
        <AdminLayout title="Profil Saya">
            {content}
        </AdminLayout>
    ) : (
        <SuperadminLayout title="Profil Saya">
            {content}
        </SuperadminLayout>
    );
}

function Field({ label, type = 'text', value, onChange, error }) {
    return (
        <div style={{ marginBottom: 18 }}>
            <label style={{
                display: 'block',
                marginBottom: 8,
                fontWeight: 600,
                fontSize: 13,
                color: '#344054',
            }}>
                {label}
            </label>

            <input
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                style={{
                    width: '100%',
                    padding: '12px 14px',
                    border: '1px solid #dfe5e1',
                    borderRadius: 8,
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontSize: 14,
                }}
            />

            {error && (
                <small style={{ color: '#dc2626', display: 'block', marginTop: 5 }}>
                    {error}
                </small>
            )}
        </div>
    );
}

const panelStyle = {
    background: '#fff',
    border: '1px solid #e5eae7',
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
};

const headingStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 25,
};

const titleStyle = {
    margin: 0,
    fontSize: 16,
    color: '#145c43',
};

const descriptionStyle = {
    margin: '5px 0 0',
    fontSize: 13,
    color: '#718096',
};

const buttonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 18px',
    background: '#16734f',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
};
