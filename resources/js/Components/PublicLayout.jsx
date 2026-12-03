
import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import '../../css/home.css';

import {
    Home,
    Grid3X3,
    Heart,
    FileText,
    UserRound,
} from 'lucide-react';

export default function PublicLayout({ children }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    const { url, props } = usePage();

    const authUser = props.auth?.user ?? null;
    const isLoggedIn = Boolean(authUser);

    const currentPath =
        url.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

    const organization = props.organization || {};

    const organizationName =
        organization.organization_name || 'Sedekah Berkah';

    const description =
        organization.organization_description ||
        'Sedekah Berkah adalah platform sedekah digital yang berfokus pada penyaluran bantuan secara terarah dan transparan di Yogyakarta.';

    const logo = organization.organization_logo
        ? `/storage/${organization.organization_logo}`
        : null;

    const isActive = (path) => {
        if (path === '/') {
            return currentPath === '/';
        }

        if (path === '/program') {
            return (
                currentPath === '/program' ||
                currentPath.startsWith('/program/')
            );
        }

        return currentPath === path;
    };

    const isAccountActive = () =>
        currentPath.startsWith('/akun') ||
        currentPath === '/login' ||
        currentPath === '/daftar';

    const Brand = () => (
        <Link href="/" className="sb-brand">
            {logo ? (
                <img
                    src={logo}
                    alt={organizationName}
                    className="sb-brand-logo"
                />
            ) : (
                <span className="sb-brand-icon">♥</span>
            )}

            <span>{organizationName}</span>
        </Link>
    );

    return (
        <div className="sb-home">
            <header className="sb-header">
                <div className="sb-container sb-nav">
                    <Brand />

                    <button
                        className="sb-menu-button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Buka menu"
                    >
                        {menuOpen ? '×' : '☰'}
                    </button>

                    <nav className={`sb-links ${menuOpen ? 'open' : ''}`}>
                        <Link
                            href="/"
                            className={isActive('/') ? 'active' : ''}
                            onClick={() => setMenuOpen(false)}
                        >
                            Beranda
                        </Link>

                        <Link
                            href="/program"
                            className={isActive('/program') ? 'active' : ''}
                            onClick={() => setMenuOpen(false)}
                        >
                            Program
                        </Link>

                        <Link
                            href="/transparansi"
                            className={
                                isActive('/transparansi') ? 'active' : ''
                            }
                            onClick={() => setMenuOpen(false)}
                        >
                            Laporan
                        </Link>

                        <Link
                            href="/tentang"
                            className={isActive('/tentang') ? 'active' : ''}
                            onClick={() => setMenuOpen(false)}
                        >
                            Tentang Kami
                        </Link>
                    </nav>

                    <div className="sb-nav-actions">
                        {isLoggedIn ? (
                            <div className="sb-profile-dropdown">
                                <button
                                    type="button"
                                    className="sb-profile-trigger"
                                    onClick={() =>
                                        setProfileMenuOpen(!profileMenuOpen)
                                    }
                                    aria-expanded={profileMenuOpen}
                                >
                                    ♙ {authUser.name || 'Profil Saya'}
                                </button>

                                {profileMenuOpen && (
                                    <div className="sb-profile-menu">
                                        <Link
                                            href="/akun"
                                            onClick={() =>
                                                setProfileMenuOpen(false)
                                            }
                                        >
                                            Dashboard Pensedekah
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.post('/logout')
                                            }
                                        >
                                            Keluar
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link href="/login" className="sb-login">
                                Login
                            </Link>
                        )}

                        <Link
                            href="/#sedekah"
                            className="sb-button sb-nav-donate"
                        >
                            Sedekah
                        </Link>
                    </div>
                </div>
            </header>

            {children}

            <footer className="sb-footer">
                <div className="sb-container">
                    <div className="sb-footer-grid">
                        <div>
                            <Brand />
                            <p>{description}</p>
                        </div>

                        <div>
                            <h4>Program</h4>

                            <Link href="/program/jumat-berkah">
                                Jumat Berkah
                            </Link>

                            <Link href="/program/subuh-berkah">
                                Subuh Berkah
                            </Link>

                            <Link href="/program/sedekah-jalanan">
                                Sedekah Jalanan
                            </Link>
                        </div>

                        <div>
                            <h4>Kontak</h4>

                            {organization.organization_address && (
                                <span>
                                    {organization.organization_address}
                                </span>
                            )}

                            {organization.organization_email && (
                                <span>
                                    {organization.organization_email}
                                </span>
                            )}

                            {organization.organization_phone && (
                                <span>
                                    {organization.organization_phone}
                                </span>
                            )}

                            {!isLoggedIn && (
                                <span>
                                    Admin · <Link href="/login">Masuk</Link>
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="sb-copyright">
                        © {new Date().getFullYear()} {organizationName}
                    </div>
                </div>
            </footer>

            <nav className="sb-mobile-bottom">
    <Link
        href="/"
        className={currentPath === '/' ? 'active' : ''}
    >
        <Home size={22} strokeWidth={2} />
        <span>Beranda</span>
    </Link>

    <Link
        href="/program"
        className={isActive('/program') ? 'active' : ''}
    >
        <Grid3X3 size={22} strokeWidth={2} />
        <span>Program</span>
    </Link>

    <Link
        href="/#sedekah"
        className="bottom-donate"
    >
        <Heart size={23} strokeWidth={2.2} />
        <span>Sedekah</span>
    </Link>

    <Link
        href="/transparansi"
        className={isActive('/transparansi') ? 'active' : ''}
    >
        <FileText size={22} strokeWidth={2} />
        <span>Laporan</span>
    </Link>

    {isLoggedIn ? (
        <Link
            href="/akun/profil"
            className={currentPath.startsWith('/akun') ? 'active' : ''}
        >
            <UserRound size={22} strokeWidth={2} />
            <span>Profil</span>
        </Link>
    ) : (
        <Link
            href="/login"
            className={isActive('/login') ? 'active' : ''}
        >
            <UserRound size={22} strokeWidth={2} />
            <span>Akun</span>
        </Link>
    )}
</nav>
        </div>
    );
}
