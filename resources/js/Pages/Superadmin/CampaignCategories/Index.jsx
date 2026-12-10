
import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import {
    Plus,
    Pencil,
    Trash2,
    Tag,
    X,
    Save,
    FolderOpen,
} from 'lucide-react';

export default function CampaignCategoriesIndex({ categories, flash }) {
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [name, setName] = useState('');
    const [deletingCategory, setDeletingCategory] = useState(null);
    
    const [showFlash, setShowFlash] = useState(true);

    useEffect(() => {
        setShowFlash(true);

        const timer = setTimeout(() => {
            setShowFlash(false);
        }, 4000);

        return () => clearTimeout(timer);
    }, [flash?.error, flash?.success]);

    const categoryList = categories?.data || [];

    function openCreate() {
        setEditingCategory(null);
        setName('');
        setShowForm(true);
    }

    function openEdit(category) {
        setEditingCategory(category);
        setName(category.name);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditingCategory(null);
        setName('');
    }

    function submit(e) {
        e.preventDefault();

        if (!name.trim()) {
            alert('Nama kategori wajib diisi.');
            return;
        }

        if (editingCategory) {
            router.put(
                `/superadmin/kategori-program/${editingCategory.id}`,
                { name: name.trim() },
                {
                    onSuccess: () => closeForm(),
                }
            );
        } else {
            router.post(
                '/superadmin/kategori-program',
                { name: name.trim() },
                {
                    onSuccess: () => closeForm(),
                }
            );
        }
    }

    function deleteCategory(category) {
        setDeletingCategory(category);
    }
    
    function confirmDeleteCategory() {
        if (!deletingCategory) return;
    
        router.delete(
            `/superadmin/kategori-program/${deletingCategory.id}`,
            {
                onSuccess: () => setDeletingCategory(null),
            }
        );
    }

    return (
        <SuperadminLayout
            title="Manajemen Kategori Program"
            activeMenu="campaign-categories"
        >
            <Head title="Manajemen Kategori Program - Sedekah Berkah" />

            
<div style={{ padding: 24 }}>
    {showFlash && flash?.error && (
        <div
            style={{
                padding: '14px 18px',
                marginBottom: 20,
                borderRadius: 10,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
            }}
        >
            <span style={{ fontSize: 20 }}>⚠️</span>

            <div style={{ flex: 1 }}>
                <strong>Kategori tidak dapat dihapus</strong>
                <p style={{ margin: '5px 0 0', fontSize: 14 }}>
                    {flash.error}
                </p>
            </div>

        </div>
    )}

    {showFlash && flash?.success && (
        <div
            style={{
                padding: '14px 18px',
                marginBottom: 20,
                borderRadius: 10,
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#166534',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
            }}
        >
            <strong style={{ flex: 1 }}>{flash.success}</strong>

        </div>
    )}

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 16,
                        marginBottom: 24,
                    }}
                >
                    <div>
                        <h2 style={{ margin: 0, fontSize: 24 }}>
                            Manajemen Kategori Program
                        </h2>
                        <p style={{ color: '#718096', marginTop: 8 }}>
                            Kelola kategori yang digunakan pada program sedekah.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreate}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '11px 16px',
                            border: 'none',
                            borderRadius: 8,
                            background: '#176b43',
                            color: '#fff',
                            cursor: 'pointer',
                            fontWeight: 600,
                        }}
                    >
                        <Plus size={18} />
                        Tambah Kategori
                    </button>
                </div>

                {showForm && (
                    <div
                        style={{
                            background: '#fff',
                            border: '1px solid #e2e8f0',
                            borderRadius: 12,
                            padding: 20,
                            marginBottom: 24,
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 18,
                            }}
                        >
                            <h3 style={{ margin: 0 }}>
                                {editingCategory
                                    ? 'Edit Kategori'
                                    : 'Tambah Kategori Baru'}
                            </h3>

                            <button
                                type="button"
                                onClick={closeForm}
                                style={{
                                    border: 'none',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={submit}>
                            <label
                                style={{
                                    display: 'block',
                                    marginBottom: 8,
                                    fontWeight: 600,
                                }}
                            >
                                Nama Kategori *
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Contoh: Bantuan Pendidikan"
                                maxLength={255}
                                required
                                style={{
                                    width: '100%',
                                    padding: 12,
                                    border: '1px solid #cbd5e0',
                                    borderRadius: 8,
                                    marginBottom: 16,
                                    boxSizing: 'border-box',
                                }}
                            />

                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    gap: 10,
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    style={{
                                        padding: '10px 16px',
                                        border: '1px solid #cbd5e0',
                                        borderRadius: 8,
                                        background: '#fff',
                                        cursor: 'pointer',
                                    }}
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        padding: '10px 16px',
                                        border: 'none',
                                        borderRadius: 8,
                                        background: '#176b43',
                                        color: '#fff',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <Save size={17} />
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div
                    style={{
                        background: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 12,
                        overflow: 'hidden',
                    }}
                >
                    <div style={{ padding: 20, borderBottom: '1px solid #e2e8f0' }}>
                        <h3
                            style={{
                                margin: 0,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 9,
                            }}
                        >
                            <FolderOpen size={20} />
                            Daftar Kategori
                        </h3>
                    </div>

                    {categoryList.length === 0 ? (
                        <div
                            style={{
                                padding: 40,
                                textAlign: 'center',
                                color: '#718096',
                            }}
                        >
                            <Tag size={36} style={{ marginBottom: 12 }} />
                            <p>Belum ada kategori program.</p>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table
                                style={{
                                    width: '100%',
                                    borderCollapse: 'collapse',
                                    minWidth: 500,
                                }}
                            >
                                <thead>
                                    <tr style={{ background: '#f7fafc' }}>
                                        <th style={thStyle}>No.</th>
                                        <th style={thStyle}>Nama Kategori</th>
                                        <th style={thStyle}>Slug</th>
                                        <th style={thStyle}>Jumlah Program</th>
                                        <th style={thStyle}>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {categoryList.map((category, index) => (
                                        <tr key={category.id}>
                                            <td style={tdStyle}>
                                                {(categories.current_page - 1) *
                                                    categories.per_page +
                                                    index +
                                                    1}
                                            </td>

                                            <td style={tdStyle}>
                                                <strong>{category.name}</strong>
                                            </td>

                                            <td style={tdStyle}>
                                                {category.slug}
                                            </td>

                                            <td style={tdStyle}>
                                                {category.campaigns_count} program
                                            </td>

                                            <td style={tdStyle}>
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        gap: 8,
                                                    }}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(category)}
                                                        title="Edit kategori"
                                                        style={actionStyle}
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => deleteCategory(category)}
                                                        title="Hapus kategori"
                                                        style={{
                                                            ...actionStyle,
                                                            color: '#dc2626',
                                                        }}
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {categories?.links && (
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 6,
                                padding: 16,
                                borderTop: '1px solid #e2e8f0',
                            }}
                        >
                            {categories.links.map((link, index) => {
                                const isPrevious = link.label.includes('previous');
                                const isNext = link.label.includes('next');

                                return (
                                    <button
                                        key={index}
                                        type="button"
                                        disabled={!link.url || link.active}
                                        onClick={() => router.visit(link.url)}
                                        aria-label={
                                            isPrevious ? 'Halaman sebelumnya' :
                                            isNext ? 'Halaman berikutnya' :
                                            `Halaman ${link.label}`
                                        }
                                        title={
                                            isPrevious ? 'Sebelumnya' :
                                            isNext ? 'Berikutnya' :
                                            `Halaman ${link.label}`
                                        }
                                        style={{
                                            padding: '7px 13px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: 6,
                                            background: link.active ? '#176b43' : '#fff',
                                            color: link.active ? '#fff' : '#334155',
                                            cursor: link.url ? 'pointer' : 'default',
                                            fontSize: 18,
                                        }}
                                    >
                                        {isPrevious ? '‹' : isNext ? '›' : (
                                            <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            {deletingCategory && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 20,
                        zIndex: 9999,
                    }}
                >
                    <div
                        style={{
                            background: '#fff',
                            width: '100%',
                            maxWidth: 430,
                            borderRadius: 16,
                            padding: 28,
                            boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                        }}
                    >
                        <div
                            style={{
                                width: 48,
                                height: 48,
                                borderRadius: '50%',
                                background: '#fef2f2',
                                color: '#dc2626',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 25,
                                marginBottom: 18,
                            }}
                        >
                            ⚠
                        </div>

                        <h3 style={{ margin: '0 0 10px', color: '#1f2937' }}>
                            Hapus Kategori?
                        </h3>

                        <p style={{ color: '#64748b', lineHeight: 1.7 }}>
                            Apakah kamu yakin ingin menghapus kategori
                            <strong> "{deletingCategory.name}"</strong>?
                            Tindakan ini tidak dapat dibatalkan.
                        </p>

                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                gap: 10,
                                marginTop: 24,
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => setDeletingCategory(null)}
                                style={{
                                    padding: '10px 18px',
                                    border: '1px solid #d1d5db',
                                    borderRadius: 8,
                                    background: '#fff',
                                    cursor: 'pointer',
                                }}
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                onClick={confirmDeleteCategory}
                                style={{
                                    padding: '10px 18px',
                                    border: 'none',
                                    borderRadius: 8,
                                    background: '#dc2626',
                                    color: '#fff',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </SuperadminLayout>
    );
    
}

const thStyle = {
    padding: 14,
    textAlign: 'left',
    fontSize: 13,
    color: '#64748b',
    borderBottom: '1px solid #e2e8f0',
};

const tdStyle = {
    padding: 14,
    borderBottom: '1px solid #edf2f7',
    fontSize: 14,
    color: '#334155',
};

const actionStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 34,
    height: 34,
    border: '1px solid #e2e8f0',
    borderRadius: 7,
    background: '#fff',
    color: '#176b43',
    cursor: 'pointer',
};
