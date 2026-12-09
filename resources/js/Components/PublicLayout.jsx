import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import '../../css/home.css';

import {
    Home,
    Grid3X3,
    Heart,
    FileText,
    UserRound,
    Instagram,
    Facebook,
    Youtube,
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

        if (
            path === '/program' ||
            path === '/cerita-kebaikan'
        ) {
            return (
                currentPath === path ||
                currentPath.startsWith(`${path}/`)
            );
        }

        return currentPath === path;
    };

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

                    {/* Tombol menu hamburger mobile */}
                    <button
                        type="button"
                        className="sb-menu-button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? '×' : '☰'}
                    </button>

                    {/* Navigasi utama */}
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
                            href="/cerita-kebaikan"
                            className={
                                isActive('/cerita-kebaikan') ? 'active' : ''
                            }
                            onClick={() => setMenuOpen(false)}
                        >
                            Cerita Kebaikan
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

                    {/* Tombol login dan sedekah */}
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

            {/* Footer */}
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
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.9 11.9 0 0 0 5.75 1.47h.01c6.55 0 11.89-5.34 11.89-11.89a11.8 11.8 0 0 0-3.43-8.45ZM12.06 21.8a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.74.98.99-3.65-.24-.37a9.87 9.87 0 1 1 8.4 4.63Zm5.42-7.4c-.3-.15-1.77-.87-2.05-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.46-.89-.8-1.49-1.78-1.67-2.08-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.53.07-.81.38-.28.3-1.06 1.03-1.06 2.51s1.09 2.91 1.24 3.11c.73.32 1.3.51 1.75.65.73.23 1.4.2 1.93.12.59-.09 1.77-.72 2.02-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z" />
                                        </svg>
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
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.1V2h-3.57v13.67a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6.05.87.14V9.27a6.5 6.5 0 1 0 5.6 6.4V8.7a8.3 8.3 0 0 0 4.85 1.56V6.7h-1.08Z" />
                                        </svg>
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

            {/* Navigasi bawah mobile: hanya menu penting */}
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
