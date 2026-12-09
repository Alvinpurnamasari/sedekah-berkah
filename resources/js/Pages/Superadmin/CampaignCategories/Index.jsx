
import React, { useState } from 'react';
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

export default function CampaignCategoriesIndex({ categories }) {
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [name, setName] = useState('');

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
        const confirmed = window.confirm(
            `Yakin ingin menghapus kategori "${category.name}"?`
        );

        if (!confirmed) return;

        router.delete(
            `/superadmin/kategori-program/${category.id}`
        );
    }

    return (
        <SuperadminLayout
            title="Manajemen Kategori Program"
            activeMenu="campaign-categories"
        >
            <Head title="Manajemen Kategori Program - Sedekah Berkah" />

            <div style={{ padding: 24 }}>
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
                            {categories.links.map((link, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    disabled={!link.url || link.active}
                                    onClick={() => router.visit(link.url)}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                    style={{
                                        padding: '7px 11px',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: 6,
                                        background: link.active ? '#176b43' : '#fff',
                                        color: link.active ? '#fff' : '#334155',
                                        cursor: link.url ? 'pointer' : 'default',
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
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
