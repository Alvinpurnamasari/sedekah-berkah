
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

    const badge = organization.about_badge || 'TENTANG KAMI';

    const title =
        organization.about_title || 'Satu Kebaikan,\nBanyak Kebahagiaan.';

    const description =
        organization.about_description ||
        organization.organization_description ||
        'Sedekah Berkah adalah platform sedekah digital yang berfokus pada penyaluran bantuan secara terarah dan transparan di Yogyakarta.';

    const image = organization.about_image
        ? `/storage/${organization.about_image}`
        : 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=85';

    const values = [
        {
            number: '01',
            title: organization.about_value_1_title || 'Mudah Bersedekah',
            description:
                organization.about_value_1_description ||
                'Memudahkan masyarakat memilih program dan target penerima bantuan.',
        },
        {
            number: '02',
            title: organization.about_value_2_title || 'Penyaluran Terarah',
            description:
                organization.about_value_2_description ||
                'Dana disalurkan melalui program Jumat Berkah, Subuh Berkah, dan Sedekah Jalanan.',
        },
        {
            number: '03',
            title: organization.about_value_3_title || 'Transparansi',
            description:
                organization.about_value_3_description ||
                'Informasi dan dokumentasi penyaluran dipublikasikan melalui laporan kegiatan.',
        },
    ];

    return (
        <PublicLayout>
            <Head title={`Tentang Kami - ${organizationName}`} />

            <main className="about-page">
                <section className="about-hero">
                    <div className="about-container">
                        <div className="about-image-wrapper">
                            <img
                                src={image}
                                alt="Kegiatan berbagi dan kepedulian kepada sesama"
                                className="about-image"
                            />

                            <div className="about-image-caption">
                                <span className="about-caption-icon">
                                    <HeartHandshake size={21} />
                                </span>
                                <div>
                                    <strong>
                                        {organization.about_image_title ||
                                            'Berbagi Kebaikan'}
                                    </strong>
                                    <span>
                                        {organization.about_image_description ||
                                            'Menebarkan manfaat untuk sesama'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="about-content">
                            <span className="about-eyebrow">
                                {badge}
                            </span>

                            <h1 style={{ whiteSpace: 'pre-line' }}>
                                {title}
                            </h1>

                            <p className="about-description">
                                {description}
                            </p>

                            <p>
                                {organization.about_paragraph_2 ||
                                    'Melalui program Jumat Berkah, Subuh Berkah, dan Sedekah Jalanan, kami menghadirkan kesempatan untuk berbagi kepada masyarakat yang membutuhkan.'}
                            </p>

                            <p>
                                {organization.about_paragraph_3 ||
                                    'Pensedekah dapat memilih program dan target penerima manfaat. Setiap kegiatan penyaluran dilengkapi laporan agar penggunaan dana dapat diketahui secara transparan.'}
                            </p>

                            <p className="about-privacy">
                                {organization.about_privacy ||
                                    'Kami berkomitmen menjaga martabat penerima manfaat dengan tidak mempublikasikan identitas atau wajah tanpa izin.'}
                            </p>

                            <Link
                                href={organization.about_button_url || '/program'}
                                className="about-button"
                            >
                                {organization.about_button_text ||
                                    'Mulai Bersedekah'}
                                <ArrowRight size={18} />
                            </Link>

                            <div className="about-location">
                                <MapPin size={17} />
                                <span>
                                    {organization.about_location ||
                                        'Yogyakarta, Indonesia'}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="about-values">
                    <div className="about-values-container">
                        {values.map((value) => (
                            <div className="about-value" key={value.number}>
                                <span>{value.number}</span>
                                <h3>{value.title}</h3>
                                <p>{value.description}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
