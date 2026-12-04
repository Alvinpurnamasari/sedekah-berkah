
import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Components/AdminLayout';
import {
    ArrowLeft,
    BookOpen,
    ImagePlus,
    Save,
    Send,
    AlertCircle,
} from 'lucide-react';
import '../../../../css/admin.css';

export default function Create({ distributions = [] }) {
    const form = useForm({
        distribution_id: '',
        title: '',
        content: '',
        action: 'draft',
        documents: [],
        captions: [],
    });

    function handleFiles(e) {
        const files = Array.from(e.target.files || []);
        form.setData('documents', files);
        form.setData('captions', files.map(() => ''));
    }

    function updateCaption(index, value) {
        const captions = [...form.data.captions];
        captions[index] = value;
        form.setData('captions', captions);
    }

    function submit(action) {
        form.transform((data) => ({
            ...data,
            action,
        }));

        form.post('/admin/cerita-kebaikan', {
            forceFormData: true,
            onFinish: () => form.transform((data) => data),
        });
    }

    return (
        <AdminLayout
            title="Tambah Cerita Kebaikan"
            activeMenu="stories"
        >
            <Head title="Tambah Cerita Kebaikan - Admin" />

            <div className="ad-content">
                <section className="ad-welcome">
                    <div>
                        <span className="ad-eyebrow">
                            DOKUMENTASI DAN INSPIRASI
                        </span>
                        <h2>Buat Cerita Kebaikan</h2>
                        <p>
                            Tuliskan kisah kegiatan penyaluran agar masyarakat
                            dapat mengetahui dampak dari kebaikan yang diberikan.
                        </p>
                    </div>

                    <div className="ad-welcome-icon">
                        <BookOpen size={38} />
                    </div>
                </section>

                <section className="ad-section">
                    <div className="ad-section-heading">
                        <div>
                            <h3>Informasi cerita</h3>
                            <p>
                                Lengkapi informasi cerita dan media pendukung.
                            </p>
                        </div>

                        <Link
                            href="/admin/cerita-kebaikan"
                            className="ad-detail-link"
                        >
                            <ArrowLeft size={17} />
                            Kembali
                        </Link>
                    </div>

                    <form
                        className="ad-panel"
                        onSubmit={(e) => {
                            e.preventDefault();
                            submit('draft');
                        }}
                    >
                        <div className="ad-dist-form-grid">
                            <div className="ad-dist-field ad-dist-full">
                                <label>Kegiatan penyaluran *</label>
                                <select
                                    value={form.data.distribution_id}
                                    onChange={(e) =>
                                        form.setData(
                                            'distribution_id',
                                            e.target.value
                                        )
                                    }
                                    required
                                >
                                    <option value="">
                                        Pilih kegiatan penyaluran
                                    </option>

                                    {distributions.map((item) => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {item.title} - {item.location}
                                        </option>
                                    ))}
                                </select>

                                {form.errors.distribution_id && (
                                    <small className="ad-dist-error">
                                        {form.errors.distribution_id}
                                    </small>
                                )}

                                {distributions.length === 0 && (
                                    <small>
                                        Belum ada kegiatan penyaluran yang
                                        memenuhi syarat untuk dibuatkan cerita.
                                    </small>
                                )}
                            </div>

                            <div className="ad-dist-field ad-dist-full">
                                <label>Judul cerita *</label>
                                <input
                                    type="text"
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    placeholder="Contoh: Berbagi Kebahagiaan Bersama Penerima Manfaat"
                                    maxLength={255}
                                    required
                                />

                                {form.errors.title && (
                                    <small className="ad-dist-error">
                                        {form.errors.title}
                                    </small>
                                )}
                            </div>

                            <div className="ad-dist-field ad-dist-full">
                                <label>Isi cerita *</label>
                                <textarea
                                    rows={10}
                                    value={form.data.content}
                                    onChange={(e) =>
                                        form.setData('content', e.target.value)
                                    }
                                    placeholder="Ceritakan latar belakang kegiatan, proses penyaluran, kondisi penerima manfaat, dan dampak kegiatan..."
                                    required
                                />

                                {form.errors.content && (
                                    <small className="ad-dist-error">
                                        {form.errors.content}
                                    </small>
                                )}
                            </div>

                            <div className="ad-dist-field ad-dist-full">
                                <label>Foto dan video cerita</label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                                    multiple
                                    onChange={handleFiles}
                                />

                                <small>
                                    Maksimal 20 file. Foto JPG, PNG, WEBP
                                    maksimal 5 MB. Video MP4, MOV, WEBM
                                    maksimal 50 MB.
                                </small>

                                {form.errors.documents && (
                                    <small className="ad-dist-error">
                                        {form.errors.documents}
                                    </small>
                                )}

                                {form.data.documents.map((file, index) => (
                                    <div
                                        key={`${file.name}-${index}`}
                                        className="ad-dist-field"
                                        style={{ marginTop: 12 }}
                                    >
                                        <strong>{file.name}</strong>

                                        <input
                                            type="text"
                                            value={form.data.captions[index] || ''}
                                            onChange={(e) =>
                                                updateCaption(
                                                    index,
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Keterangan media (opsional)"
                                        />

                                        {form.errors[`documents.${index}`] && (
                                            <small className="ad-dist-error">
                                                {form.errors[`documents.${index}`]}
                                            </small>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <section className="ad-notice">
                            <AlertCircle size={21} />
                            <div>
                                <strong>Informasi pengajuan</strong>
                                <p>
                                    Draft hanya tersimpan di halaman Admin.
                                    Jika diajukan, cerita akan menunggu
                                    pemeriksaan Superadmin sebelum diterbitkan.
                                </p>
                            </div>
                        </section>

                        {form.errors.action && (
                            <small className="ad-dist-error">
                                {form.errors.action}
                            </small>
                        )}

                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                gap: 12,
                                flexWrap: 'wrap',
                                marginTop: 20,
                            }}
                        >
                            <button
                                type="button"
                                className="ad-detail-link"
                                disabled={form.processing}
                                onClick={() => submit('draft')}
                            >
                                <Save size={17} />
                                Simpan Draft
                            </button>

                            <button
                                type="button"
                                className="ad-primary-button"
                                disabled={form.processing || distributions.length === 0}
                                onClick={() => submit('submit')}
                            >
                                <Send size={17} />
                                Ajukan ke Superadmin
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}
