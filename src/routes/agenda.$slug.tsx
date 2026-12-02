import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Share2,
  Users,
  Check,
} from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { getInformasiPageData } from '@/queries/informasi'

interface AgendaScheduleItem {
  id: number
  slug: string
  day: string
  month: string
  category: string
  feeLabel: string
  title: string
  description: string
  dateLabel: string
  timeLabel: string
  location: string
  audienceLabel?: string
  imageUrl?: string | null
}

// Agenda Utama Unggulan (Hero Card Default)
const featuredHeroAgenda: AgendaScheduleItem = {
  id: 100,
  slug: 'festival-tahunan-karang-pakuan-2025',
  day: '23',
  month: 'NOV',
  category: 'BUDAYA & KESENIAN RAKYAT',
  feeLabel: 'Pendaftaran Gratis',
  title: 'Festival Tahunan Karang Pakuan 2025',
  description:
    'Perayaan akbar pembuka tahun menghadirkan pawai seni reog & degung bambu, pameran kriya tangan warga 6 dusun, pasar jajan kuliner tradisional, dan pesta kembang api tepian sawah.',
  dateLabel: '23 November',
  timeLabel: '08.00 – 22.00 WIB',
  location: 'Lapangan Utama Desa Karang Pakuan',
  audienceLabel: 'Terbuka Umum (Gratis)',
  imageUrl: null,
}

// Daftar Jadwal Kegiatan (AgendaListSection)
const defaultAgendaScheduleList: AgendaScheduleItem[] = [
  {
    id: 1,
    slug: 'festival-desa-karang-pakuan',
    day: '25',
    month: 'JAN',
    category: 'BUDAYA & KESENIAN RAKYAT',
    feeLabel: 'Pendaftaran Gratis',
    title: 'Festival Desa Karang Pakuan',
    description:
      'Perhelatan budaya masyarakat Desa Karang Pakuan menampilkan kesenian tradisional Sunda, bazar kuliner khas warga, dan pameran produk UMKM lokal.',
    dateLabel: '25 Januari',
    timeLabel: '08.00 – 22.00 WIB',
    location: 'Lapangan Desa Karang Pakuan',
    audienceLabel: 'Terbuka Umum (Gratis)',
    imageUrl: null,
  },
  {
    id: 2,
    slug: 'edukasi-lingkungan-di-bmd',
    day: '08',
    month: 'FEB',
    category: 'EDUKASI & KONSERVASI',
    feeLabel: 'Pendaftaran Gratis',
    title: 'Edukasi Lingkungan di BMD',
    description:
      'Program pembelajaran ekosistem pesisir Waduk Jatigede, konservasi lahan hijau, serta praktik pengelolaan sampah terpadu di kawasan Basisir Muda Demang.',
    dateLabel: '08 Februari',
    timeLabel: '09.00 – 13.00 WIB',
    location: 'Kawasan BMD & Hutan Konservasi Desa',
    imageUrl: null,
  },
  {
    id: 3,
    slug: 'jelajah-alam-bersama-komunitas',
    day: '21',
    month: 'FEB',
    category: 'WISATA ALAM & KOMUNITAS',
    feeLabel: 'Pendaftaran Gratis',
    title: 'Jelajah Alam Bersama Komunitas',
    description:
      'Kegiatan trekking menyusuri perbukitan asri Karang Pakuan, kunjungan ke Kampung Tohaga, dan ramah tamah bersama komunitas pemuda desa.',
    dateLabel: '21 Februari',
    timeLabel: '06.30 – 11.30 WIB',
    location: 'Desa Wisata Karang Pakuan (Start Balai Desa)',
    imageUrl: null,
  },
  {
    id: 4,
    slug: 'pelatihan-olahan-hasil-tani-kemasan-kreatif',
    day: '02',
    month: 'MAR',
    category: 'EKONOMI & UMKM DESA',
    feeLabel: 'Pendaftaran Gratis',
    title: 'Pelatihan Olahan Hasil Tani & Kemasan Kreatif',
    description:
      'Workshop peningkatan kualitas olahan pangan singkong, hasil perikanan waduk, serta desain kemasan modern bagi pelaku UMKM dan KWT.',
    dateLabel: '02 Maret',
    timeLabel: '09.00 – 15.00 WIB',
    location: 'Balai Kemasyarakatan Dusun 2 Pakuan',
    imageUrl: null,
  },
  {
    id: 5,
    slug: 'pentas-musik-bambu-pasar-kuliner-tradisional',
    day: '15',
    month: 'MAR',
    category: 'SENI & KULINER LOKAL',
    feeLabel: 'Pendaftaran Gratis',
    title: 'Pentas Musik Bambu & Pasar Kuliner Tradisional',
    description:
      'Pertunjukan alunan angklung dan calung bambu diiringi sajian kuliner tradisional khas pedesaan Karang Pakuan pada sore hingga malam hari.',
    dateLabel: '15 Maret',
    timeLabel: '16.00 – 21.30 WIB',
    location: 'Alun-Alun Karang Pakuan',
    imageUrl: null,
  },
  {
    id: 6,
    slug: 'aksi-bersih-sungai-penanaman-500-bibit-pohon',
    day: '28',
    month: 'MAR',
    category: 'LINGKUNGAN & GOTONG ROYONG',
    feeLabel: 'Pendaftaran Gratis',
    title: 'Aksi Bersih Sungai & Penanaman 500 Bibit Pohon',
    description:
      'Gerakan penghijauan bantaran sungai dan penanaman 500 bibit pohon produktif bersama warga desa, Karang Taruna, dan pengunjung.',
    dateLabel: '28 Maret',
    timeLabel: '07.00 – 10.30 WIB',
    location: 'Bantaran Sungai Pakuan Asri',
    imageUrl: null,
  },
]

export const Route = createFileRoute('/agenda/$slug')({
  loader: async () => await getInformasiPageData(),
  component: AgendaDetailPage,
})

function AgendaDetailPage() {
  const { slug } = Route.useParams()
  const { whatsapp1, articles } = Route.useLoaderData()
  const [copied, setCopied] = useState(false)

  // Gabungkan agenda dari D1 (jika ada kategori AGENDA) dengan daftar default
  const dbAgendaItems: AgendaScheduleItem[] = articles
    .filter((item) => item.category.toUpperCase().includes('AGENDA'))
    .map((item) => {
      const parts = item.displayDate.trim().split(/\s+/)
      return {
        id: item.id,
        slug: item.slug,
        day: parts[0] || '01',
        month: (parts[1] || 'JAN').slice(0, 3).toUpperCase(),
        category: item.category.toUpperCase(),
        feeLabel: 'Pendaftaran Gratis',
        title: item.title,
        description: item.content || item.summary,
        dateLabel: item.displayDate,
        timeLabel: '08.00 – 16.00 WIB',
        location: item.summary || 'Desa Wisata Karang Pakuan',
        imageUrl: item.imageUrl,
      }
    })

  const scheduleList =
    dbAgendaItems.length > 0 ? dbAgendaItems : defaultAgendaScheduleList

  // Cari agenda yang sesuai dengan parameter URL $slug, atau tampilkan featuredHeroAgenda
  const activeHeroAgenda =
    scheduleList.find((item) => item.slug === slug) ||
    (slug === featuredHeroAgenda.slug ? featuredHeroAgenda : featuredHeroAgenda)

  const handleShareAgenda = async () => {
    const shareUrl = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({
          title: activeHeroAgenda.title,
          text: activeHeroAgenda.description,
          url: shareUrl,
        })
        return
      } catch {
        // lanjut ke salin tautan jika dibatalkan
      }
    }
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* 1. HERO SECTION AGENDA */}
      <PageHero
        badge="AGENDA & KEGIATAN"
        title="Jadwal Acara"
        highlightedTitle="Desa Wisata Karang Pakuan"
        subtitle="Mark Your Calendar, Join the Celebration"
        description="Catat tanggalnya dan jangan lewatkan ragam festival budaya, acara adat, hingga kegiatan seru yang akan berlangsung sepanjang tahun di Desa Wisata Karang Pakuan."
        imageSrc="/images/Heroimage.png"
        bottomFadeColor="#F8FAFC"
      >
        <a
          href="#kalender-acara"
          className="inline-flex items-center gap-2 bg-[#ea7c1d] hover:bg-[#d66d12] text-white font-sans text-sm font-semibold px-6 py-3 rounded-full shadow-lg transition-all cursor-pointer"
        >
          <span>Kalender Acara</span>
          <ChevronDown className="w-4 h-4" />
        </a>

        <a
          href={`https://wa.me/${whatsapp1}?text=Halo%20Desa%20Wisata%20Karang%20Pakuan,%20saya%20ingin%20mendaftar%20kegiatan%20${encodeURIComponent(activeHeroAgenda.title)}.`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white font-sans text-sm font-semibold px-6 py-3 rounded-full shadow-lg transition-all"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 shrink-0"
            aria-hidden="true"
          >
            <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
            <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
          </svg>
          <span>Daftar Kegiatan</span>
        </a>
      </PageHero>

      {/* 2. HERO CARD AGENDA (SOROTAN DETAIL AGENDA) */}
      <section className="pt-6 pb-8 bg-[#F8FAFC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to="/informasi-kontak"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f3456] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Informasi &amp; Kontak</span>
          </Link>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Gambar Kiri */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#06090e] shadow-xs">
                {activeHeroAgenda.imageUrl ? (
                  <img
                    src={activeHeroAgenda.imageUrl}
                    alt={activeHeroAgenda.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0e3963] via-[#08223d] to-[#041120]" />
                )}
              </div>
            </div>

            {/* Konten Kanan */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block px-3.5 py-1 rounded-full text-[10px] font-bold tracking-[0.14em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                  {activeHeroAgenda.category}
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{activeHeroAgenda.feeLabel}</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0f3456] leading-tight tracking-tight">
                {activeHeroAgenda.title}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeHeroAgenda.description}
              </p>

              {/* Metadata Tanggal, Jam & Lokasi */}
              <div className="space-y-2 pt-1 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-2.5 font-semibold text-[#0f3456]">
                  <Calendar className="w-4 h-4 text-[#0f3456] shrink-0" />
                  <span>
                    {activeHeroAgenda.dateLabel} • {activeHeroAgenda.timeLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600">
                  <MapPin className="w-4 h-4 text-[#ea7c1d] shrink-0" />
                  <span>{activeHeroAgenda.location}</span>
                </div>
              </div>

              {/* Dua Tombol Aksi */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${whatsapp1}?text=Halo%20Desa%20Wisata%20Karang%20Pakuan,%20saya%20ingin%20daftar%20hadir%20gratis%20untuk%20acara%20${encodeURIComponent(activeHeroAgenda.title)}.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-full shadow-sm transition-colors"
                >
                  <span>Daftar Hadir Gratis</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleShareAgenda}
                  className="inline-flex items-center gap-2 bg-sky-50/90 hover:bg-sky-100 border border-sky-200/80 text-[#0f3456] text-xs sm:text-sm font-semibold px-5 py-3 rounded-full transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Tautan Disalin</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Bagikan Acara</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. AGENDA LIST SECTION (KALENDER ACARA) */}
      <section
        id="kalender-acara"
        className="pt-4 pb-16 bg-[#F8FAFC] scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {scheduleList.map((agenda) => {
            const isSelected = agenda.slug === activeHeroAgenda.slug
            return (
              <div
                key={agenda.id}
                className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                  isSelected
                    ? 'border-sky-300 ring-2 ring-sky-100 shadow-sm'
                    : 'border-slate-200/80 shadow-2xs hover:border-sky-200 hover:shadow-sm'
                }`}
              >
                {/* Kiri: Kotak Tanggal + Judul & Metadata */}
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-[#072a4a] text-white flex flex-col items-center justify-center shrink-0 shadow-2xs">
                    <span className="text-base font-extrabold leading-none">
                      {agenda.day}
                    </span>
                    <span className="text-[10px] font-bold tracking-wider uppercase text-sky-200 mt-1">
                      {agenda.month}
                    </span>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-[#0f3456] leading-snug">
                      {agenda.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{agenda.location}</span>
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{agenda.timeLabel}</span>
                      </span>

                      {agenda.audienceLabel && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{agenda.audienceLabel}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Kanan: Tombol Detail & Daftar > */}
                <div className="self-end sm:self-center shrink-0">
                  <Link
                    to="/agenda/$slug"
                    params={{ slug: agenda.slug }}
                    onClick={() =>
                      window.scrollTo({ top: 380, behavior: 'smooth' })
                    }
                    className="inline-flex items-center gap-1.5 bg-[#072a4a] hover:bg-[#0f3456] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-colors shadow-2xs"
                  >
                    <span>Detail &amp; Daftar</span>
                    <span aria-hidden="true">›</span>
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}