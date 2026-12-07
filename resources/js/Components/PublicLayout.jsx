
import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import '../../css/home.css';

import {
    Home,
    Grid3X3,
    Heart,
    FileText,
    UserRound,
    MessageCircle,
    Instagram,
    Facebook,
    Youtube,
    Music2,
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

    // Nomor WhatsApp dari pengaturan sistem
    const whatsappNumber = organization.whatsapp_number
        ? organization.whatsapp_number.replace(/\D/g, '').replace(/^0/, '62')
        : '';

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

                        {/* Identitas lembaga */}
                        <div>
                            <Brand />
                            <p>{description}</p>
                        </div>

                        {/* Daftar program */}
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

                        {/* Informasi kontak */}
                        <div>
                            <h4>Kontak</h4>

                            {organization.organization_address && (
                                <span>
                                    {organization.organization_address}
                                </span>
                            )}

                            {organization.organization_email && (
                                <a
                                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(organization.organization_email)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {organization.organization_email}
                                </a>
                            )}

                            {organization.organization_phone && (
                                <span>
                                    {organization.organization_phone}
                                </span>
                            )}

                            {organization.organization_website && (
                                <a
                                    href={organization.organization_website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {organization.organization_website}
                                </a>
                            )}

                            {!isLoggedIn && (
                                <span>
                                    Admin · <Link href="/login">Masuk</Link>
                                </span>
                            )}

                            {/* Ikon media sosial */}
                            <div className="sb-social-links">
                                {whatsappNumber && (
                                    <a
                                        href={`https://wa.me/${whatsappNumber}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="WhatsApp"
                                        title="WhatsApp"
                                    >
                                        <MessageCircle size={20} />
                                    </a>
                                )}

                                {organization.instagram_url && (
                                    <a
                                        href={organization.instagram_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Instagram"
                                        title="Instagram"
                                    >
                                        <Instagram size={20} />
                                    </a>
                                )}

                                {organization.facebook_url && (
                                    <a
                                        href={organization.facebook_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Facebook"
                                        title="Facebook"
                                    >
                                        <Facebook size={20} />
                                    </a>
                                )}

                                {organization.youtube_url && (
                                    <a
                                        href={organization.youtube_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="YouTube"
                                        title="YouTube"
                                    >
                                        <Youtube size={20} />
                                    </a>
                                )}

                                {organization.tiktok_url && (
                                    <a
                                        href={organization.tiktok_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="TikTok"
                                        title="TikTok"
                                    >
                                        <Music2 size={20} />
                                    </a>
                                )}
                            </div>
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
                        className={
                            currentPath.startsWith('/akun') ? 'active' : ''
                        }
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
