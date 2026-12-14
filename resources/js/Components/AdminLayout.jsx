import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Megaphone,
    Users,
    Receipt,
    HandHeart,
    Images,
    Wallet,
    FileText,
    BookOpen,
    LogOut,
    ShieldCheck,
    Menu,
    X,
    Bell,
    ClipboardList,
    CheckCheck,
    UserRound, ChevronDown
} from 'lucide-react';

import '../../css/admin.css';

const adminMenus = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        url: '/admin',
    },
    {
        id: 'campaigns',
        label: 'Manajemen Program',
        icon: Megaphone,
        url: '/admin/program',
    },
    {
        id: 'beneficiaries',
        label: 'Target Penerima',
        icon: Users,
        url: '/admin/target-penerima',
    },
    {
        id: 'transactions',
        label: 'Transaksi',
        icon: Receipt,
        url: '/admin/transaksi',
    },
    {
        id: 'distribution',
        label: 'Penyaluran Dana',
        icon: HandHeart,
        url: '/admin/penyaluran',
    },
    {
        id: 'documentation',
        label: 'Dokumentasi',
        icon: Images,
        url: '/admin/dokumentasi',
    },
    {
        id: 'expenses',
        label: 'Pengeluaran',
        icon: Wallet,
        url: '/admin/pengeluaran',
    },
    {
        id: 'reports',
        label: 'Laporan Kegiatan',
        icon: FileText,
        url: '/admin/laporan-kegiatan',
    },
    {
        id: 'stories',
        label: 'Cerita Kebaikan',
        icon: BookOpen,
        url: '/admin/cerita-kebaikan',
    },
];

export default function AdminLayout({
    title,
    activeMenu,
    children = null,
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notificationLoading, setNotificationLoading] = useState(false);
    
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
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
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
                setProfileMenuOpen(false);
            }
        }
    
        function handleEscape(event) {
            if (event.key === 'Escape') {
                setNotificationOpen(false);
                setProfileMenuOpen(false);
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
    const user = auth?.user;

    const initials = (user?.name || 'Admin')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase();
        
    function getCsrfToken() {
        return document.querySelector(
            'meta[name="csrf-token"]'
        )?.content || '';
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
    
    async function handleNotificationClick(notification) {
        if (!notification.read_at) {
            await markAsRead(notification.id);
        }
    
        setNotificationOpen(false);
    
        const url = notification.data?.url;
    
        if (url) {
            router.visit(url);
        }
    }
    
    function formatNotificationDate(date) {
        if (!date) return '';
    
        return new Date(date).toLocaleString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    }
    function navigate(item) {
        if (item.url) {
            router.visit(item.url);
            setSidebarOpen(false);
        }
    }

    function logout() {
        router.post('/logout');
    }

    return (
        <>
            <Head title={`${title} - Sedekah Berkah`} />

            <div className="ad-app">
                {sidebarOpen && (
                    <button
                        className="ad-overlay"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Tutup menu"
                    />
                )}

                <aside className={`ad-sidebar ${sidebarOpen ? 'show' : ''}`}>
                    <div className="ad-brand">
                        <div className="ad-brand-icon">♥</div>

                        <div>
                            <strong>Sedekah Berkah</strong>
                            <small>Administration</small>
                        </div>

                        <button
                            className="ad-close"
                            onClick={() => setSidebarOpen(false)}
                            aria-label="Tutup sidebar"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="ad-role">
                        <ShieldCheck size={17} />
                        ADMIN OPERASIONAL
                    </div>

                    <div className="ad-menu-title">
                        MENU OPERASIONAL
                    </div>

                    <nav className="ad-navigation">
                        {adminMenus.map(item => {
                            const Icon = item.icon;
                            const active = activeMenu === item.id;

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`ad-menu-item ${
                                        active ? 'active' : ''
                                    } ${!item.url ? 'upcoming' : 'ad-menu-link'}`}
                                    onClick={() => navigate(item)}
                                    title={!item.url
                                        ? 'Modul akan diaktifkan pada tahap berikutnya'
                                        : item.label}
                                >
                                    <Icon size={19} />
                                    <span>{item.label}</span>

                                    {active && (
                                        <span className="ad-active-dot" />
                                    )}

                                    {!item.url && (
                                        <span className="ad-coming">
                                            Segera
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="ad-sidebar-bottom">
                        <div className="ad-sidebar-note">
                            <ClipboardList size={20} />

                            <div>
                                <strong>Area operasional</strong>
                                <small>Kelola kegiatan dan laporan</small>
                            </div>
                        </div>

                        <button
                            className="ad-logout"
                            onClick={logout}
                        >
                            <LogOut size={18} />
                            Keluar
                        </button>
                    </div>
                </aside>

                <div className="ad-main">
                    <header className="ad-header">
                        <div className="ad-header-left">
                            <button
                                className="ad-mobile-menu"
                                onClick={() => setSidebarOpen(true)}
                                aria-label="Buka menu"
                            >
                                <Menu size={22} />
                            </button>

                            <div>
                                <div className="ad-breadcrumb">
                                    Admin / {title}
                                </div>

                                <h1>{title}</h1>
                            </div>
                        </div>

                        <div className="ad-header-right">
                            <span className="ad-admin-status">
                                <span />
                                Area Admin
                            </span>

                            <div className="ad-notification-wrapper" ref={notificationRef}>
                            <button
                                type="button"
                                className="ad-notification"
                                title="Notifikasi"
                                onClick={() => {
                                    setNotificationOpen(!notificationOpen);

                                    if (!notificationOpen) {
                                        fetchNotifications();
                                    }
                                }}
                            >
                                <Bell size={19} />

                                {unreadCount > 0 && (
                                    <span className="ad-notification-badge">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {notificationOpen && (
                                <div className="ad-notification-dropdown">
                                    <div className="ad-notification-header">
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

                                    <div className="ad-notification-list">
                                        {notificationLoading && notifications.length === 0 ? (
                                            <div className="ad-notification-empty">
                                                Memuat notifikasi...
                                            </div>
                                        ) : notifications.length === 0 ? (
                                            <div className="ad-notification-empty">
                                                <Bell size={25} />
                                                <strong>Belum ada notifikasi</strong>
                                                <span>Aktivitas terbaru akan muncul di sini.</span>
                                            </div>
                                        ) : (
                                            notifications.map(notification => {
                                                const data = notification.data || {};

                                                return (
                                                    <button
                                                        type="button"
                                                        key={notification.id}
                                                        className={`ad-notification-item ${
                                                            !notification.read_at ? 'unread' : ''
                                                        }`}
                                                        onClick={() => openNotification(notification)}
                                                    >
                                                        {!notification.read_at && (
                                                            <span className="ad-notification-dot" />
                                                        )}

                                                        <div className="ad-notification-content">
                                                            <strong>
                                                                {data.title || 'Informasi'}
                                                            </strong>

                                                            <p>
                                                                {data.message ||
                                                                    data.description ||
                                                                    'Ada aktivitas baru.'}
                                                            </p>

                                                            <small>
                                                                {notification.created_at
                                                                    ? new Date(
                                                                        notification.created_at
                                                                    ).toLocaleString('id-ID', {
                                                                        day: '2-digit',
                                                                        month: 'short',
                                                                        year: 'numeric',
                                                                        hour: '2-digit',
                                                                        minute: '2-digit',
                                                                    })
                                                                    : ''}
                                                            </small>
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="ad-profile-wrapper" ref={profileRef}>
    <button
        type="button"
        className="ad-avatar"
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        aria-expanded={profileMenuOpen}
        title="Menu Profil"
    >
        {initials}
    </button>

    {profileMenuOpen && (
        <div className="ad-profile-dropdown">
            <div className="ad-profile-identity">
                <div className="ad-profile-large-avatar">
                    {initials}
                </div>

                <strong>{user?.name || 'Admin'}</strong>
                <span>{user?.email || ''}</span>
                <small>Admin Operasional</small>
            </div>

            <div className="ad-profile-divider" />

            <button
                type="button"
                onClick={() => {
                    setProfileMenuOpen(false);
                    router.visit('/admin/profil');
                }}
            >
                <UserRound size={17} />
                Profil Saya
            </button>

            <button
                type="button"
                className="ad-profile-logout"
                onClick={() => {
                    setProfileMenuOpen(false);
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

                    <main className="ad-content">
                        {children}
                    </main>

                    <footer className="ad-footer">
                        © {new Date().getFullYear()} Sedekah Berkah
                        <span>Admin Operational Panel</span>
                    </footer>
                </div>
            </div>
        </>
    );
}
