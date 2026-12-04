
import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Components/AdminLayout';
import {
    ArrowLeft,
    BookOpen,
    ImagePlus,
    Save,
    Send,
    Trash2,
    AlertCircle,
} from 'lucide-react';
import '../../../../css/admin.css';

export default function Edit({ story, distributions = [] }) {
    const form = useForm({
        distribution_id: story.distribution_id || '',
        title: story.title || '',
        content: story.content || '',
        action: 'draft',
        documents: [],
        captions: [],
        delete_documents: [],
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

    function toggleDelete(documentId) {
        const current = form.data.delete_documents;

        form.setData(
            'delete_documents',
            current.includes(documentId)
                ? current.filter((id) => id !== documentId)
                : [...current, documentId]
        );
    }

    function submit(action) {
        form.transform((data) => ({
            ...data,
            action,
            _method: 'put',
        }));

        form.post(`/admin/cerita-kebaikan/${story.id}`, {
            forceFormData: true,
            onFinish: () => form.transform((data) => data),
        });
    }

    return (
        <AdminLayout
            title="Edit Cerita Kebaikan"
            activeMenu="stories"
        >
            <Head title="Edit Cerita Kebaikan - Admin" />

            <div className="ad-content">
                <section className="ad-welcome">
                    <div>
                        <span className="ad-eyebrow">
                            DOKUMENTASI DAN INSPIRASI
                        </span>
                        <h2>Edit Cerita Kebaikan</h2>
                        <p>
                            Perbarui informasi cerita dan media pendukungnya.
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
                                Periksa kembali informasi sebelum menyimpan
                                atau mengajukan ulang cerita.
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
                            </div>

                            <div className="ad-dist-field ad-dist-full">
                                <label>Judul cerita *</label>
                                <input
                                    type="text"
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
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
                                    required
                                />

                                {form.errors.content && (
                                    <small className="ad-dist-error">
                                        {form.errors.content}
                                    </small>
                                )}
                            </div>

                            <div className="ad-dist-field ad-dist-full">
                                <label>Media yang sudah diunggah</label>

                                {story.documents?.length ? (
                                    story.documents.map((document) => {
                                        const marked = form.data.delete_documents.includes(
                                            document.id
                                        );

                                        return (
                                            <div
                                                key={document.id}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    gap: 12,
                                                    padding: 12,
                                                    marginBottom: 10,
                                                    border: '1px solid #ddd',
                                                    borderRadius: 8,
                                                    opacity: marked ? 0.5 : 1,
                                                }}
                                            >
                                                <div>
                                                    <strong>
                                                        {document.file_type === 'video'
                                                            ? 'Video'
                                                            : 'Foto'}
                                                    </strong>
                                                    <p>
                                                        {document.caption ||
                                                            'Tanpa keterangan'}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="ad-detail-link"
                                                    onClick={() =>
                                                        toggleDelete(document.id)
                                                    }
                                                >
                                                    <Trash2 size={16} />
                                                    {marked
                                                        ? 'Batalkan'
                                                        : 'Hapus'}
                                                </button>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <small>
                                        Belum ada media yang diunggah.
                                    </small>
                                )}

                                {form.errors.delete_documents && (
                                    <small className="ad-dist-error">
                                        {form.errors.delete_documents}
                                    </small>
                                )}
                            </div>

                            <div className="ad-dist-field ad-dist-full">
                                <label>Tambah foto atau video</label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                                    multiple
                                    onChange={handleFiles}
                                />

                                <small>
                                    Maksimal 20 file tambahan. Foto maksimal
                                    5 MB dan video maksimal 50 MB.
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

                        {story.revision_note && (
                            <section className="ad-notice">
                                <AlertCircle size={21} />
                                <div>
                                    <strong>Catatan revisi Superadmin</strong>
                                    <p>{story.revision_note}</p>
                                </div>
                            </section>
                        )}

                        <section className="ad-notice">
                            <AlertCircle size={21} />
                            <div>
                                <strong>Informasi pengajuan</strong>
                                <p>
                                    Simpan sebagai draft untuk melanjutkan
                                    nanti, atau ajukan ulang agar diperiksa
                                    Superadmin.
                                </p>
                            </div>
                        </section>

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
                                disabled={form.processing}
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
