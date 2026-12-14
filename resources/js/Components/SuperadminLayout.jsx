import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Head, router, Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, Users, Megaphone, Wallet,
    Receipt, HandHeart, ClipboardList, ChartNoAxesCombined,
    History, Settings, LogOut, Menu, X, Bell, CheckCheck, ShieldCheck,
    ArrowLeftRight, Landmark, ChartPie, CreditCard, MapPin,
    BookOpen, Tag, UserRound, ChevronDown
} from 'lucide-react';
import '../../css/superadmin.css';

const menus = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, url: '/superadmin' },
    { id: 'users', label: 'Manajemen Pengguna', icon: Users, url: '/superadmin/pengguna' },
    { id: 'regions', label: 'Manajemen Wilayah', icon: MapPin, url: '/superadmin/wilayah' },
    { id: 'programs', label: 'Manajemen Program', icon: Megaphone, url: '/superadmin/program' },
    { id: 'campaign-categories', label: 'Kategori Program', icon: Tag, url: '/superadmin/kategori-program' },
    { id: 'finance', label: 'Manajemen Keuangan', icon: Wallet, url: '/superadmin/keuangan' },
    { id: 'gateway-fees', label: 'Biaya Payment Gateway', icon: CreditCard, url: '/superadmin/biaya-payment-gateway' },
    { id: 'allocation', label: 'Alokasi Dana', icon: ChartPie, url: '/superadmin/alokasi-dana' },
    { id: 'donation-accounts', label: 'Rekening Donasi', icon: Landmark, url: '/superadmin/rekening-donasi' },
    { id: 'transactions', label: 'Manajemen Transaksi', icon: Receipt, url: '/superadmin/transaksi' },
    { id: 'reconciliation', label: 'Rekonsiliasi Transaksi', icon: ArrowLeftRight, url: '/superadmin/rekonsiliasi' },
    { id: 'distribution', label: 'Penyaluran Dana', icon: HandHeart, url: '/superadmin/penyaluran' },
    { id: 'stories', label: 'Cerita Kebaikan', icon: BookOpen, url: '/superadmin/cerita-kebaikan' },
    { id: 'expenses', label: 'Pengeluaran & Persetujuan', icon: ClipboardList, url: '/superadmin/pengeluaran' },
    { id: 'reports', label: 'Laporan & Transparansi', icon: ChartNoAxesCombined, url: '/superadmin/laporan' },
    { id: 'audit', label: 'Audit Log', icon: ClipboardList, url: '/superadmin/audit-log' },
    { id: 'settings', label: 'Pengaturan Sistem', icon: Settings, url: '/superadmin/pengaturan' },
];

export default function SuperadminLayout({ title, activeMenu, children }) {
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
        console.error(error);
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
const { auth } = usePage().props;
const user = auth?.user;

const [profileOpen, setProfileOpen] = useState(false);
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
    }

    function handleEscape(event) {
        if (event.key === 'Escape') {
            setNotificationOpen(false);
        }
    }

    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
        document.removeEventListener('pointerdown', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
    };
}, []);
const initials = (user?.name || 'Superadmin')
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
    try {
        const response = await fetch(`/notifications/${id}/read`, {
            method: 'PATCH',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
        });

        if (!response.ok) {
            const errorText = await response.text();
        
            console.error('Detail kegagalan notifikasi:', {
                status: response.status,
                statusText: response.statusText,
                response: errorText,
            });
        
            throw new Error(
                `Gagal memperbarui notifikasi. HTTP ${response.status}`
            );
        }
        await fetchNotifications();
    } catch (error) {
        console.error('Gagal menandai notifikasi:', error);
        alert('Notifikasi gagal ditandai. Periksa Console browser.');
        throw error;
    }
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
            throw new Error('Gagal memperbarui notifikasi.');
        }

        await fetchNotifications();
    } catch (error) {
        console.error(error);
    }
}

async function openNotification(notification) {
    if (!notification.read_at) {
        await markAsRead(notification.id);
    }

    const url =
        notification.data?.url ||
        notification.data?.link;

    setNotificationOpen(false);

    if (url) {
        router.visit(url);
    }
}

    useEffect(() => {
        const timer = requestAnimationFrame(() => {
            const activeItem = document.querySelector('.sa-menu-item.active');
    
            if (activeItem) {
                activeItem.scrollIntoView({
                    behavior: 'auto',
                    block: 'center',
                });
            }
        });
    
        return () => cancelAnimationFrame(timer);
    }, [activeMenu]);
    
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

            <div className="sa-app">
                {sidebarOpen && (
                    <button
                        className="sa-overlay"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Tutup menu"
                    />
                )}

                <aside className={`sa-sidebar ${sidebarOpen ? 'show' : ''}`}>
                    <div className="sa-brand">
                        <div className="sa-brand-icon">♥</div>
                        <div>
                            <strong>Sedekah Berkah</strong>
                            <small>Administration</small>
                        </div>
                        <button
                            className="sa-close"
                            onClick={() => setSidebarOpen(false)}
                            aria-label="Tutup sidebar"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="sa-role">
                        <ShieldCheck size={17} />
                        SUPERADMIN
                    </div>

                    <div className="sa-menu-title">MENU UTAMA</div>

                    <nav className="sa-navigation">
                        {menus.map(item => {
                            const Icon = item.icon;

                            return (
                                <button
                                    key={item.id}
                                    className={`sa-menu-item ${activeMenu === item.id ? 'active' : ''}`}
                                    onClick={() => navigate(item)}
                                    type="button"
                                >
                                    <Icon size={19} />
                                    <span>{item.label}</span>
                                    {activeMenu === item.id && (
                                        <span className="sa-active-dot" />
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="sa-sidebar-bottom">
                        <div className="sa-sidebar-note">
                            <ShieldCheck size={20} />
                            <div>
                                <strong>Akses tertinggi</strong>
                                <small>Pengawasan seluruh sistem</small>
                            </div>
                        </div>

                        <button className="sa-logout" onClick={logout}>
                            <LogOut size={18} />
                            Keluar
                        </button>
                    </div>
                </aside>

                <div className="sa-main">
                    <header className="sa-header">
                        <div className="sa-header-left">
                            <button
                                className="sa-mobile-menu"
                                onClick={() => setSidebarOpen(true)}
                                aria-label="Buka menu"
                            >
                                <Menu size={22} />
                            </button>

                            <div>
                                <div className="sa-breadcrumb">
                                    Superadmin / {title}
                                </div>
                                <h1>{title}</h1>
                            </div>
                        </div>

                        <div className="sa-header-right">
                            <span className="sa-admin-status">
                                <span /> Sistem Admin
                            </span>
                            <div className="sa-notification-wrapper" ref={notificationRef}>
                            <button
                                type="button"
                                className="sa-notification"
                                title="Notifikasi"
                                onClick={() => setNotificationOpen(!notificationOpen)}
                            >
                                <Bell size={19} />

                                {unreadCount > 0 && (
                                    <span className="sa-notification-badge">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {notificationOpen && (
                                <div className="sa-notification-dropdown">
                                    <div className="sa-notification-header">
                                        <div>
                                            <strong>Notifikasi</strong>
                                            <small>{unreadCount} belum dibaca</small>
                                        </div>

                                        {unreadCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={markAllAsRead}
                                                title="Tandai semua sudah dibaca"
                                            >
                                                <CheckCheck size={16} />
                                                Baca semua
                                            </button>
                                        )}
                                    </div>

                                    <div className="sa-notification-list">
                                        {notificationLoading && notifications.length === 0 ? (
                                            <div className="sa-notification-empty">
                                                Memuat notifikasi...
                                            </div>
                                        ) : notifications.length === 0 ? (
                                            <div className="sa-notification-empty">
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
                                                        className={`sa-notification-item ${
                                                            !notification.read_at ? 'unread' : ''
                                                        }`}
                                                        onClick={() => openNotification(notification)}
                                                    >
                                                        <span className="sa-notification-dot" />

                                                        <span className="sa-notification-content">
                                                            <strong>
                                                                {data.title || 'Informasi'}
                                                            </strong>

                                                            <span>
                                                                {data.message ||
                                                                    data.description ||
                                                                    'Ada aktivitas baru.'}
                                                            </span>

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
                                                        </span>
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="sa-profile-wrapper" ref={profileRef}>
    <button
        type="button"
        className="sa-avatar"
        onClick={() => setProfileOpen(!profileOpen)}
        aria-expanded={profileOpen}
        title="Menu Profil"
    >
        {initials}
    </button>

    {profileOpen && (
        <div className="sa-profile-dropdown">
            <div className="sa-profile-identity">
                <div className="sa-profile-large-avatar">
                    {initials}
                </div>

                <strong>{user?.name || 'Superadmin'}</strong>
                <span>{user?.email || ''}</span>
                <small>Superadmin</small>
            </div>

            <div className="sa-profile-divider" />

            <Link
                href="/superadmin/profil"
                onClick={() => setProfileOpen(false)}
            >
                <UserRound size={17} />
                Profil Saya
            </Link>

            <button
                type="button"
                className="sa-profile-logout"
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

                    <main className="sa-content">
                        {children}
                    </main>

                    <footer className="sa-footer">
                        © {new Date().getFullYear()} Sedekah Berkah
                        <span>Superadmin Control Panel</span>
                    </footer>
                </div>
            </div>
        </>
    );
}
