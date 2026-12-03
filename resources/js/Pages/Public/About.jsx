import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { MapPin, HeartHandshake, ArrowRight } from 'lucide-react';
import PublicLayout from '../../Components/PublicLayout';
import '../../../css/about.css';

export default function About() {
    const { props } = usePage();
    const organization = props.organization || {};

    const organizationName =
        organization.organization_name || 'Sedekah Berkah';

    const description =
        organization.organization_description ||
        'Sedekah Berkah adalah platform sedekah digital yang berfokus pada penyaluran bantuan secara terarah dan transparan di Yogyakarta.';

    return (
        <PublicLayout>
            <Head title={`Tentang Kami - ${organizationName}`} />

            <main className="about-page">
                <section className="about-hero">
                    <div className="about-container">
                        <div className="about-image-wrapper">
                            <img
                                src="https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=85"
                                alt="Kegiatan berbagi dan kepedulian kepada sesama"
                                className="about-image"
                            />

                            <div className="about-image-caption">
                                <span className="about-caption-icon">
                                    <HeartHandshake size={21} />
                                </span>
                                <div>
                                    <strong>Berbagi Kebaikan</strong>
                                    <span>Menebarkan manfaat untuk sesama</span>
                                </div>
                            </div>
                        </div>

                        <div className="about-content">
                            <span className="about-eyebrow">
                                TENTANG KAMI
                            </span>

                            <h1>
                                Satu Kebaikan,
                                <br />
                                Banyak Kebahagiaan.
                            </h1>

                            <p className="about-description">
                                {description}
                            </p>

                            <p>
                                Melalui program Jumat Berkah, Subuh Berkah,
                                dan Sedekah Jalanan, kami menghadirkan
                                kesempatan untuk berbagi kepada masyarakat
                                yang membutuhkan.
                            </p>

                            <p>
                                Pensedekah dapat memilih program dan target
                                penerima manfaat. Setiap kegiatan penyaluran
                                dilengkapi laporan agar penggunaan dana dapat
                                diketahui secara transparan.
                            </p>

                            <p className="about-privacy">
                                Kami berkomitmen menjaga martabat penerima
                                manfaat dengan tidak mempublikasikan identitas
                                atau wajah tanpa izin.
                            </p>

                            <Link
                                href="/program"
                                className="about-button"
                            >
                                Mulai Bersedekah
                                <ArrowRight size={18} />
                            </Link>

                            <div className="about-location">
                                <MapPin size={17} />
                                <span>Yogyakarta, Indonesia</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="about-values">
                    <div className="about-values-container">
                        <div className="about-value">
                            <span>01</span>
                            <h3>Mudah Bersedekah</h3>
                            <p>
                                Memudahkan masyarakat memilih program dan
                                target penerima bantuan.
                            </p>
                        </div>

                        <div className="about-value">
                            <span>02</span>
                            <h3>Penyaluran Terarah</h3>
                            <p>
                                Dana disalurkan melalui program Jumat Berkah,
                                Subuh Berkah, dan Sedekah Jalanan.
                            </p>
                        </div>

                        <div className="about-value">
                            <span>03</span>
                            <h3>Transparansi</h3>
                            <p>
                                Informasi dan dokumentasi penyaluran
                                dipublikasikan melalui laporan kegiatan.
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
