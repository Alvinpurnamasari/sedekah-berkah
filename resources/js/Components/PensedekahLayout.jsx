import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Heart,
    FileText,
    UserRound,
    LogOut,
    Menu,
    X,
    HeartHandshake,
    ShieldCheck,
    Megaphone,
    MapPinned,
    Images,
    Bell,
    CheckCheck,
} from 'lucide-react';

import '../../css/pensedekah.css';

const menus = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        url: '/akun',
    },
    {
        id: 'donations',
        label: 'Riwayat Donasi',
        icon: Heart,
        url: '/akun/donasi',
    },
    {
        id: 'programs',
        label: 'Program',
        icon: Megaphone,
        url: '/akun/program',
    },
    {
        id: 'reports',
        label: 'Laporan Penyaluran',
        icon: FileText,
        url: '/akun/penyaluran',
    },
    {
        id: 'documentation',
        label: 'Dokumentasi',
        icon: Images,
        url: '/akun/dokumentasi',
    },
    {
        id: 'tracking',
        label: 'Tracking Penyaluran',
        icon: MapPinned,
        url: '/akun/tracking',
    },
    {
        id: 'profile',
        label: 'Profil Saya',
        icon: UserRound,
        url: '/akun/profil',
    },
];
const mobileMenus = [
    {
        id: 'dashboard',
        label: 'Beranda',
        icon: LayoutDashboard,
        url: '/akun',
    },
    {
        id: 'programs',
        label: 'Program',
        icon: Megaphone,
        url: '/akun/program',
    },
    {
        id: 'donations',
        label: 'Donasi',
        icon: Heart,
        url: '/akun/donasi',
    },
    {
        id: 'reports',
        label: 'Laporan',
        icon: FileText,
        url: '/akun/penyaluran',
    },
    {
        id: 'profile',
        label: 'Profil',
        icon: UserRound,
        url: '/akun/profil',
    },
];
export default function PensedekahLayout({
    title,
    activeMenu,
    children,
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notificationLoading, setNotificationLoading] = useState(false);
    const notificationRef = useRef(null);
    const profileRef = useRef(null);
    
    useEffect(() => {
        function handleClickOutside(event) {
            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setNotificationOpen(false);
            }
    
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }
        }
    
        function handleEscape(event) {
            if (event.key === 'Escape') {
                setNotificationOpen(false);
                setProfileOpen(false);
            }
        }
    
        document.addEventListener('pointerdown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
    
        return () => {
            document.removeEventListener('pointerdown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);
    const { auth } = usePage().props;
    const currentUrl = usePage().url;
    const user = auth?.user;
    const [profileOpen, setProfileOpen] = useState(false);
    const fetchNotifications = useCallback(async () => {
        try {
            setNotificationLoading(true);

            const response = await fetch('/notifications', {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                throw new Error('Gagal mengambil notifikasi.');
            }

            const result = await response.json();
            setNotifications(result.notifications || []);
            setUnreadCount(result.unread_count || 0);
        } catch (error) {
            console.error('Gagal mengambil notifikasi:', error);
        } finally {
            setNotificationLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    function getCsrfToken() {
        return document.querySelector('meta[name="csrf-token"]')?.content || '';
    }

    async function markAsRead(id) {
        const response = await fetch(`/notifications/${id}/read`, {
            method: 'PATCH',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
        });

        if (!response.ok) {
            throw new Error(`Gagal memperbarui notifikasi: HTTP ${response.status}`);
        }

        await fetchNotifications();
    }

    async function markAllAsRead() {
        try {
            const response = await fetch('/notifications/read-all', {
                method: 'PATCH',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            await fetchNotifications();
        } catch (error) {
            console.error('Gagal menandai semua notifikasi:', error);
        }
    }

    async function openNotification(notification) {
        try {
            if (!notification.read_at) {
                await markAsRead(notification.id);
            }

            const url = notification.data?.url || notification.data?.link;
            setNotificationOpen(false);

            if (url) {
                router.visit(url);
            }
        } catch (error) {
            console.error('Gagal membuka notifikasi:', error);
        }
    }

    const currentPath = currentUrl.split('?')[0];

    const detectedActiveMenu =
        currentPath === '/akun'
            ? 'dashboard'
            : currentPath.startsWith('/akun/donasi')
                ? 'donations'
                : currentPath.startsWith('/akun/program')
                    ? 'programs'
                    : currentPath.startsWith('/akun/tracking')
                        ? 'tracking'
                        : currentPath.startsWith('/akun/dokumentasi')
                            ? 'documentation'
                            : currentPath.startsWith('/akun/penyaluran')
                                ? 'reports'
                                : currentPath.startsWith('/akun/profil')
                                    ? 'profile'
                                    : null;

    const initials = (user?.name || 'Pensedekah')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase();

    function navigate(item) {
        if (!item.url) return;

        router.visit(item.url);
        setSidebarOpen(false);
    }

    function logout() {
        router.post('/logout');
    }

    return (
        <>
            <Head title={`${title} - Sedekah Berkah`} />

            <div className="pd-app">
                {sidebarOpen && (
                    <button
                        className="pd-overlay"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Tutup menu"
                    />
                )}

                <aside className={`pd-sidebar ${sidebarOpen ? 'show' : ''}`}>
                    <div className="pd-brand">
                        <div className="pd-brand-icon">
                            <HeartHandshake size={25} />
                        </div>

                        <div className="pd-brand-text">
                            <strong>Sedekah Berkah</strong>
                            <small>Platform Kebaikan</small>
                        </div>

                        <button
                            className="pd-close"
                            onClick={() => setSidebarOpen(false)}
                            aria-label="Tutup sidebar"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="pd-role">
                        <ShieldCheck size={17} />
                        AKUN PENSEDEKAH
                    </div>

                    <div className="pd-menu-title">MENU UTAMA</div>

                    <nav className="pd-navigation">
                        {menus.map(item => {
                            const Icon = item.icon;
                            const active =
                                (activeMenu || detectedActiveMenu) === item.id;

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`pd-menu-item ${
                                        active ? 'active' : ''
                                    } ${!item.url ? 'disabled' : ''}`}
                                    onClick={() => navigate(item)}
                                    disabled={!item.url}
                                >
                                    <Icon size={20} />
                                    <span>{item.label}</span>

                                    {!item.url && (
                                        <small className="pd-coming">
                                            Segera
                                        </small>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="pd-sidebar-bottom">
                        <Link
                            href="/"
                            className="pd-public-home"
                        >
                            <LayoutDashboard size={19} />
                            Kembali ke Beranda Publik
                        </Link>
                        <div className="pd-sidebar-note">
                            <HeartHandshake size={23} />
                            <div>
                                <strong>Terus Berbuat Baik</strong>
                                <small>Setiap kebaikan berarti</small>
                            </div>
                        </div>

                        <button
                            className="pd-logout"
                            onClick={logout}
                            type="button"
                        >
                            <LogOut size={19} />
                            Keluar
                        </button>
                    </div>
                </aside>

                <div className="pd-main">
                    <header className="pd-header">
                        <div className="pd-header-left">
                            <button
                                className="pd-mobile-menu"
                                onClick={() => setSidebarOpen(true)}
                                aria-label="Buka menu"
                            >
                                <Menu size={22} />
                            </button>

                            <div>
                                <div className="pd-breadcrumb">
                                    Pensedekah / {title}
                                </div>
                                <h1>{title}</h1>
                            </div>
                        </div>

                        <div className="pd-header-right">
                            <div className="pd-notification-wrapper" ref={notificationRef}>
                                <button
                                    type="button"
                                    className="pd-notification"
                                    title="Notifikasi"
                                    aria-label="Buka notifikasi"
                                    aria-expanded={notificationOpen}
                                    onClick={() => {
                                        setNotificationOpen(!notificationOpen);
                                        if (!notificationOpen) fetchNotifications();
                                    }}
                                >
                                    <Bell size={19} />
                                    {unreadCount > 0 && (
                                        <span className="pd-notification-badge">
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </span>
                                    )}
                                </button>

                                {notificationOpen && (
                                    <div className="pd-notification-dropdown">
                                        <div className="pd-notification-header">
                                            <div>
                                                <strong>Notifikasi</strong>
                                                <small>{unreadCount} belum dibaca</small>
                                            </div>
                                            {unreadCount > 0 && (
                                                <button type="button" onClick={markAllAsRead}>
                                                    <CheckCheck size={16} />
                                                    Baca semua
                                                </button>
                                            )}
                                        </div>

                                        <div className="pd-notification-list">
                                            {notificationLoading && notifications.length === 0 ? (
                                                <div className="pd-notification-empty">Memuat notifikasi...</div>
                                            ) : notifications.length === 0 ? (
                                                <div className="pd-notification-empty">
                                                    <Bell size={25} />
                                                    <strong>Belum ada notifikasi</strong>
                                                    <span>Informasi donasi dan penyaluran akan muncul di sini.</span>
                                                </div>
                                            ) : (
                                                notifications.map(notification => {
                                                    const data = notification.data || {};
                                                    return (
                                                        <button
                                                            type="button"
                                                            key={notification.id}
                                                            className={`pd-notification-item ${!notification.read_at ? 'unread' : ''}`}
                                                            onClick={() => openNotification(notification)}
                                                        >
                                                            {!notification.read_at && <span className="pd-notification-dot" />}
                                                            <span className="pd-notification-content">
                                                                <strong>{data.title || 'Informasi'}</strong>
                                                                <span>{data.message || data.description || 'Ada aktivitas baru.'}</span>
                                                                <small>
                                                                    {notification.created_at
                                                                        ? new Date(notification.created_at).toLocaleString('id-ID', {
                                                                            day: '2-digit', month: 'short', year: 'numeric',
                                                                            hour: '2-digit', minute: '2-digit',
                                                                        })
                                                                        : ''}
                                                                </small>
                                                            </span>
                                                        </button>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pd-user-menu" ref={profileRef}>
                                <button
                                    type="button"
                                    className="pd-user-trigger"
                                    onClick={() => setProfileOpen(!profileOpen)}
                                    aria-expanded={profileOpen}
                                >

                                    <div className="pd-avatar">
                                        {initials}
                                    </div>
                                </button>

                                {profileOpen && (
                                    <div className="pd-profile-dropdown">
                                        <div className="pd-profile-identity">
                                            <div className="pd-profile-avatar">
                                                {initials}
                                            </div>
                                            <strong>{user?.name || 'Pensedekah'}</strong>
                                            <span>{user?.email || ''}</span>
                                            <small>Pengguna Pensedekah</small>
                                        </div>

                                        <div className="pd-profile-divider" />

                                        <Link
                                            href="/akun/profil"
                                            onClick={() => setProfileOpen(false)}
                                        >
                                            <UserRound size={17} />
                                            Profil Saya
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setProfileOpen(false);
                                                logout();
                                            }}
                                        >
                                            <LogOut size={17} />
                                            Keluar
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    <main className="pd-content">
                        {children}
                    </main>

                    <footer className="pd-footer">
                        <span>
                            © {new Date().getFullYear()} Sedekah Berkah
                        </span>
                        <span>Bersama Menebar Kebaikan</span>
                    </footer>
                    <nav className="pd-mobile-bottom-nav" aria-label="Navigasi akun">
    {mobileMenus.map(item => {
        const Icon = item.icon;
        const active =
            (activeMenu || detectedActiveMenu) === item.id;

        return (
            <button
                key={item.id}
                type="button"
                className={`pd-bottom-item ${active ? 'active' : ''}`}
                onClick={() => navigate(item)}
                aria-current={active ? 'page' : undefined}
            >
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                <span>{item.label}</span>
            </button>
        );
    })}
</nav>
                </div>
            </div>
        </>
    );
}
