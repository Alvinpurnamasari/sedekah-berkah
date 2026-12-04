
import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import SuperadminLayout from '../../../Components/SuperadminLayout';
import {
    MapPin, Plus, Pencil, X, Users, HandHeart,
    CheckCircle2, XCircle, Save, Power
} from 'lucide-react';
import '../../../../css/superadmin-campaigns.css';
import '../../../../css/superadmin-regions.css';

export default function RegionIndex({ regions = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingRegion, setEditingRegion] = useState(null);

    const form = useForm({
        name: '',
        description: '',
    });

    function openCreate() {
        setEditingRegion(null);
        form.reset();
        form.clearErrors();
        setModalOpen(true);
    }

    function openEdit(region) {
        setEditingRegion(region);
        form.clearErrors();
        form.setData({
            name: region.name || '',
            description: region.description || '',
        });
        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
        setEditingRegion(null);
        form.reset();
        form.clearErrors();
    }

    function submit(e) {
        e.preventDefault();

        if (editingRegion) {
            form.put(`/superadmin/wilayah/${editingRegion.id}`, {
                onSuccess: () => closeModal(),
            });
        } else {
            form.post('/superadmin/wilayah', {
                onSuccess: () => closeModal(),
            });
        }
    }

    function toggleStatus(region) {
        const action = region.is_active ? 'menonaktifkan' : 'mengaktifkan';

        if (!window.confirm(
            `Yakin ingin ${action} wilayah "${region.name}"?`
        )) {
            return;
        }

        router.patch(`/superadmin/wilayah/${region.id}/status`, {}, {
            preserveScroll: true,
        });
    }

    const activeCount = regions.filter(region => region.is_active).length;
    const inactiveCount = regions.length - activeCount;

    return (
        <SuperadminLayout
            title="Manajemen Wilayah"
            activeMenu="regions"
        >
            <Head title="Manajemen Wilayah - Sedekah Berkah" />

            <div className="sc-page">
                <section className="sc-intro">
                    <div>
                        <span className="sc-eyebrow">
                            PENGELOLAAN WILAYAH
                        </span>
                        <h2>Manajemen Wilayah</h2>
                        <p>
                            Kelola wilayah operasional dan pembagian akses
                            Admin berdasarkan wilayah masing-masing.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="sc-primary"
                        onClick={openCreate}
                    >
                        <Plus size={18} />
                        Tambah Wilayah
                    </button>
                </section>

                <div className="sr-stats">
                    <div className="sr-stat-card">
                        <div className="sr-stat-icon">
                            <MapPin size={22} />
                        </div>
                        <div>
                            <span>Total Wilayah</span>
                            <strong>{regions.length}</strong>
                        </div>
                    </div>

                    <div className="sr-stat-card">
                        <div className="sr-stat-icon active">
                            <CheckCircle2 size={22} />
                        </div>
                        <div>
                            <span>Wilayah Aktif</span>
                            <strong>{activeCount}</strong>
                        </div>
                    </div>

                    <div className="sr-stat-card">
                        <div className="sr-stat-icon inactive">
                            <XCircle size={22} />
                        </div>
                        <div>
                            <span>Wilayah Nonaktif</span>
                            <strong>{inactiveCount}</strong>
                        </div>
                    </div>
                </div>

                <section className="sr-panel">
                    <div className="sr-panel-heading">
                        <div>
                            <h3>Daftar Wilayah</h3>
                            <p>
                                Seluruh wilayah yang terdaftar dalam sistem.
                            </p>
                        </div>
                        <MapPin size={22} />
                    </div>

                    <div className="sr-table-wrap">
                        <table className="sr-table">
                            <thead>
                                <tr>
                                    <th>No.</th>
                                    <th>Nama Wilayah</th>
                                    <th>Deskripsi</th>
                                    <th>Jumlah Admin</th>
                                    <th>Penyaluran</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {regions.length > 0 ? (
                                    regions.map((region, index) => (
                                        <tr key={region.id}>
                                            <td>{index + 1}</td>

                                            <td>
                                                <strong>{region.name}</strong>
                                            </td>

                                            <td>
                                                {region.description || '-'}
                                            </td>

                                            <td>
                                                <span className="sr-count">
                                                    <Users size={15} />
                                                    {region.users_count || 0}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="sr-count">
                                                    <HandHeart size={15} />
                                                    {region.distributions_count || 0}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={`sr-status ${
                                                    region.is_active
                                                        ? 'is-active'
                                                        : 'is-inactive'
                                                }`}>
                                                    {region.is_active
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="sr-actions">
                                                    <button
                                                        type="button"
                                                        className="sr-action edit"
                                                        title="Edit wilayah"
                                                        onClick={() => openEdit(region)}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`sr-action ${
                                                            region.is_active
                                                                ? 'deactivate'
                                                                : 'activate'
                                                        }`}
                                                        title={
                                                            region.is_active
                                                                ? 'Nonaktifkan'
                                                                : 'Aktifkan'
                                                        }
                                                        onClick={() => toggleStatus(region)}
                                                    >
                                                        <Power size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="sr-empty">
                                            <MapPin size={30} />
                                            <strong>Belum ada wilayah</strong>
                                            <span>
                                                Tambahkan wilayah pertama untuk
                                                mulai mengatur akses Admin.
                                            </span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {modalOpen && (
                <div
                    className="sr-modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="sr-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="sr-modal-heading">
                            <div>
                                <h3>
                                    {editingRegion
                                        ? 'Edit Wilayah'
                                        : 'Tambah Wilayah'}
                                </h3>
                                <p>
                                    Lengkapi informasi wilayah operasional.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="sr-close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={submit}>
                            <div className="sr-field">
                                <label>Nama Wilayah *</label>
                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={e => form.setData(
                                        'name',
                                        e.target.value
                                    )}
                                    placeholder="Contoh: Sleman"
                                    required
                                />
                                {form.errors.name && (
                                    <small>{form.errors.name}</small>
                                )}
                            </div>

                            <div className="sr-field">
                                <label>Deskripsi</label>
                                <textarea
                                    value={form.data.description}
                                    onChange={e => form.setData(
                                        'description',
                                        e.target.value
                                    )}
                                    placeholder="Keterangan wilayah (opsional)"
                                    rows="4"
                                />
                                {form.errors.description && (
                                    <small>{form.errors.description}</small>
                                )}
                            </div>

                            <div className="sr-modal-actions">
                                <button
                                    type="button"
                                    className="sr-cancel"
                                    onClick={closeModal}
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    className="sr-save"
                                    disabled={form.processing}
                                >
                                    <Save size={17} />
                                    {form.processing
                                        ? 'Menyimpan...'
                                        : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SuperadminLayout>
    );
}
