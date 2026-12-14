import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Users,
  Check,
  Tag,
  Mountain,
  Compass,
  Landmark,
  Calendar,
  MessageSquare,
  CalendarCheck,
  CreditCard,
  Flag,
  FileText,
  QrCode,
  MapPin,
  Play,
  X,
  ExternalLink,
} from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import {
  getPaketWisataPageData,
  type PaketWisataItem,
} from '@/queries/paket-wisata'

const wahanaEdukasiList = [
  {
    nomor: '01',
    judul: 'ODTW BMD',
    deskripsi:
      'Edukasi alam, konservasi pesisir danau Jatigede, pemahaman bentang alam geografi.',
    tag: 'Observasi Ekosistem',
    tagColor: 'text-sky-600',
  },
  {
    nomor: '02',
    judul: 'Kampung Tohaga',
    deskripsi:
      'Praktik pertanian organik, mencangkul, membibit tanaman sayur, dan panen sayuran lokal.',
    tag: 'Hands-on Farming',
    tagColor: 'text-emerald-600',
  },
  {
    nomor: '03',
    judul: 'Kandang WISDOM',
    deskripsi:
      'Pengenalan peternakan domba unggul, interaksi memberi pakan, serta pengolahan pupuk kandang.',
    tag: 'Edukasi Satwa & Ternak',
    tagColor: 'text-orange-600',
  },
  {
    nomor: '04',
    judul: 'Bank Sampah YKDC',
    deskripsi:
      'Workshop 3R (Reduce, Reuse, Recycle), simulasi pemilahan sampah anorganik & kreasi daur ulang.',
    tag: 'Zero-Waste Action',
    tagColor: 'text-[#0f3456]',
  },
]

const aktivitasPilihanList = [
  {
    icon: 'alam',
    bgClass: 'bg-emerald-600',
    judul: 'Trekking / Jelajah Alam',
    deskripsi:
      'Menyusuri perbukitan hijau, panorama Waduk Jatigede, dan udara segar pedesaan.',
  },
  {
    icon: 'edukasi',
    bgClass: 'bg-sky-600',
    judul: 'Edukasi Lingkungan',
    deskripsi:
      'Pengenalan ekosistem air tawar, konservasi pohon lokal, serta pertanian organik.',
  },
  {
    icon: 'budaya',
    bgClass: 'bg-[#ea7c1d]',
    judul: 'Belajar Budaya Desa',
    deskripsi:
      'Mengenal kesenian Sunda buhun, kuliner tradisional, dan keramahan tata krama kearifan warga.',
  },
  {
    icon: 'kelompok',
    bgClass: 'bg-[#0f3456]',
    judul: 'Aktivitas Kelompok',
    deskripsi:
      'Program Outbound, team building, fun games seru untuk instansi, komunitas, & sekolah.',
  },
]

const fasilitasUmumList = [
  'Pendamping / pemandu lokal berpengalaman',
  'Tiket masuk seluruh destinasi wisata',
  'Perlengkapan kegiatan (sesuai paket pilihan)',
  'Konsumsi (snack khas / makan, sesuai paket)',
  'Dokumentasi kegiatan (opsional / rombongan)',
]

const reservationSteps = [
  {
    nomor: '1',
    icon: Calendar,
    judul: 'Pilih Paket Wisata',
    deskripsi: 'Tentukan paket yang cocok untuk Anda atau kelompok.',
  },
  {
    nomor: '2',
    icon: MessageSquare,
    judul: 'Hubungi Pengelola',
    deskripsi: 'Kirim pesan WhatsApp ke admin resmi wisata.',
  },
  {
    nomor: '3',
    icon: CalendarCheck,
    judul: 'Tanggal & Peserta',
    deskripsi: 'Sepakati jadwal kunjungan dan jumlah orang.',
  },
  {
    nomor: '4',
    icon: CreditCard,
    judul: 'Konfirmasi & Bayar',
    deskripsi: 'Lakukan konfirmasi sesuai petunjuk resmi panitia.',
  },
  {
    nomor: '5',
    icon: Flag,
    judul: 'Nikmati Liburan',
    deskripsi: 'Rasakan pengalaman autentik & berkesan di desa.',
  },
]

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '')
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0]
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null
      }
      const v = parsed.searchParams.get('v')
      return v ? `https://www.youtube.com/embed/${v}?autoplay=1` : null
    }
  } catch {
    return null
  }
  return null
}

function getRundownOpenHref(url: string): string {
  const lower = url.toLowerCase().split('?')[0]
  if (lower.endsWith('.doc') || lower.endsWith('.docx')) {
    const fullUrl =
      typeof window !== 'undefined' && url.startsWith('/')
        ? `${window.location.origin}${url}`
        : url
    if (fullUrl.startsWith('http://') || fullUrl.startsWith('https://')) {
      return `https://docs.google.com/gview?url=${encodeURIComponent(fullUrl)}&embedded=false`
    }
  }
  return url
}

export const Route = createFileRoute('/paket-wisata')({
  loader: async () => await getPaketWisataPageData(),
  component: PaketWisataPage,
})

function PaketWisataPage() {
  const { whatsappNumber, paketList } = Route.useLoaderData()
  const [activeVideoPaket, setActiveVideoPaket] =
    useState<PaketWisataItem | null>(null)

  const getDotColorClass = (color: PaketWisataItem['badge_dot_color']) => {
    switch (color) {
      case 'emerald':
        return 'bg-emerald-500'
      case 'orange':
        return 'bg-[#ea7c1d]'
      default:
        return 'bg-sky-500'
    }
  }

  const renderAktivitasIcon = (type: string) => {
    switch (type) {
      case 'alam':
        return <Mountain className="w-5 h-5 text-white" />
      case 'edukasi':
        return <Compass className="w-5 h-5 text-white" />
      case 'budaya':
        return <Landmark className="w-5 h-5 text-white" />
      default:
        return <Users className="w-5 h-5 text-white" />
    }
  }

  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* 1. HERO SECTION PAKET WISATA */}
      <PageHero
        badge="PAKET WISATA"
        title="Rencana Perjalanan"
        highlightedTitle="Desa Wisata Karangpakuan"
        subtitle="Curated Trips, Meaningful Experiences"
        description="Pilihan paket kunjungan terpadu untuk menikmati keindahan alam, budaya, edukasi, dan pengalaman bermakna di desa kami."
        imageSrc="/images/Heroimage.png"
        bottomFadeColor="#F8FAFC"
      >
        <a
          href="#pilihan-paket"
          className="inline-flex items-center gap-2 bg-[#ea7c1d] hover:bg-[#d66d12] text-white font-sans text-sm font-semibold px-6 py-3 rounded-full shadow-lg transition-all cursor-pointer"
        >
          <span>Daftar Paket</span>
          <ChevronDown className="w-4 h-4" />
        </a>

        <a
          href={`https://wa.me/${whatsappNumber}?text=Halo%20Desa%20Wisata%20Karangpakuan,%20saya%20ingin%20memesan%20paket%20wisata.`}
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
          <span>Pesan Sekarang</span>
        </a>
      </PageHero>

      {/* 2. PILIHAN PAKET WISATA KARANG PAKUAN (TATA LETAK HORIZONTAL PER KARTU) */}
      <section
        id="pilihan-paket"
        className="pt-8 pb-8 bg-[#F8FAFC] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                EKSPLORASI LENGKAP
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0f3456] tracking-tight">
                Pilihan Paket Wisata Karangpakuan
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Pilih skema perjalanan sesuai dengan kebutuhan kelompok,
                keluarga, atau rombongan Anda di Desa Wisata Karangpakuan
                (Waduk Jatigede).
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/90 shadow-2xs text-xs font-semibold text-[#0f3456] self-start lg:self-end">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Semua paket didampingi pemandu lokal terverifikasi</span>
            </div>
          </div>

          {/* Daftar Kartu Paket Wisata Horizontal (Foto Kiri Ukuran Utuh, Detail di Kanan) */}
          <div className="space-y-7">
            {paketList.map((paket) => {
              const isPopuler = paket.is_populer === 1
              const waText = encodeURIComponent(
                `Halo Desa Wisata Karangpakuan, saya ingin memesan *${paket.judul}* (${paket.harga} ${paket.satuan_harga}). Mohon info jadwal dan ketersediaannya.`,
              )

              return (
                <div
                  key={paket.id}
                  className={`relative bg-white rounded-3xl overflow-hidden transition-all ${
                    isPopuler
                      ? 'border-2 border-[#ea7c1d] shadow-xl'
                      : 'border border-slate-200/80 shadow-sm hover:shadow-md'
                  }`}
                >
                  {/* Pita POPULER di Pojok Kanan Atas */}
                  {isPopuler && (
                    <div className="absolute top-5 -right-10 w-36 bg-[#ea7c1d] text-white text-[10px] font-extrabold tracking-widest uppercase text-center py-1 rotate-45 shadow-md z-20">
                      POPULER
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    {/* KOLOM KIRI: FOTO / QR CODE UKURAN ASLI UTUH (TIDAK TERPOTONG) */}
                    <div className="lg:col-span-5 bg-slate-100/90 border-b lg:border-b-0 lg:border-r border-slate-200/80 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#0f3456] text-xs font-bold shadow-2xs border border-slate-200/70">
                          <span
                            className={`w-2 h-2 rounded-full ${getDotColorClass(
                              paket.badge_dot_color,
                            )}`}
                          />
                          <span>{paket.kategori_badge}</span>
                        </span>

                        {isPopuler && paket.label_highlight && (
                          <span className="px-2.5 py-1 rounded-md bg-[#ea7c1d] text-white font-bold text-[11px]">
                            {paket.label_highlight}
                          </span>
                        )}
                      </div>

                      {/* Gambar ditampilkan dengan ukuran proporsional aslinya (w-full h-auto object-contain) */}
                      <div className="flex-1 flex items-center justify-center my-auto">
                        {paket.image_url ? (
                          <img
                            src={paket.image_url}
                            alt={paket.judul}
                            className="w-full h-auto max-h-[520px] object-contain rounded-2xl shadow-sm bg-white"
                          />
                        ) : (
                          <div className="w-full min-h-[260px] rounded-2xl bg-gradient-to-br from-[#0d131f] via-[#06090e] to-[#020306] flex flex-col items-center justify-center p-6 text-center text-slate-300">
                            <Compass className="w-10 h-10 text-sky-400 mb-2 opacity-80" />
                            <p className="text-xs font-semibold">
                              {paket.judul}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* KOLOM KANAN: SELURUH KETERANGAN, RUNDOWN, FASILITAS, QR/MAPS, VIDEO & HARGA */}
                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                      <div className="space-y-5">
                        {/* Judul & Deskripsi */}
                        <div className="space-y-2.5 pr-6">
                          <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456]">
                            {paket.judul}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                            {paket.deskripsi}
                          </p>

                          {/* Tombol Buka Rundown Acara (PDF / Word) jika diinput Admin */}
                          {paket.rundown_url && (
                            <div className="pt-1.5">
                              <a
                                href={getRundownOpenHref(paket.rundown_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0f3456] text-xs font-bold transition-colors"
                              >
                                <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                                <span>Buka Rundown Acara</span>
                                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Info Durasi & Kapasitas Grup */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3.5 px-4 rounded-2xl bg-slate-50/90 border border-slate-200/70 text-xs">
                          <div className="flex items-center justify-between sm:justify-start gap-2.5">
                            <span className="inline-flex items-center gap-1.5 text-slate-500">
                              <Clock
                                className={`w-4 h-4 ${
                                  isPopuler
                                    ? 'text-[#ea7c1d]'
                                    : 'text-[#0f3456]'
                                }`}
                              />
                              <span>Durasi:</span>
                            </span>
                            <span className="font-bold text-[#0f3456]">
                              {paket.durasi}
                            </span>
                          </div>

                          <div className="flex items-center justify-between sm:justify-start gap-2.5">
                            <span className="inline-flex items-center gap-1.5 text-slate-500">
                              <Users
                                className={`w-4 h-4 ${
                                  isPopuler
                                    ? 'text-[#ea7c1d]'
                                    : 'text-[#0f3456]'
                                }`}
                              />
                              <span>Kapasitas:</span>
                            </span>
                            <span className="font-bold text-[#0f3456]">
                              {paket.kapasitas}
                            </span>
                          </div>
                        </div>

                        {/* Grid Fasilitas Lengkap & Fasilitas Umum */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {/* Fasilitas Lengkap Termasuk */}
                          <div className="space-y-2.5">
                            <p className="text-[11px] font-extrabold tracking-wider uppercase text-slate-400">
                              FASILITAS LENGKAP TERMASUK
                            </p>
                            <ul className="space-y-2">
                              {paket.fasilitas.map((fas, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-xs text-slate-700 leading-snug"
                                >
                                  <Check
                                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                      isPopuler
                                        ? 'text-[#ea7c1d]'
                                        : 'text-emerald-600'
                                    }`}
                                  />
                                  <span>{fas}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Fasilitas Umum (Poin-poin) */}
                          {paket.fasilitas_umum.length > 0 && (
                            <div className="space-y-2.5">
                              <p className="text-[11px] font-extrabold tracking-wider uppercase text-slate-400">
                                FASILITAS UMUM
                              </p>
                              <ul className="space-y-2">
                                {paket.fasilitas_umum.map((umum, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-2 text-xs text-slate-700 leading-snug"
                                  >
                                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-600" />
                                    <span>{umum}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Keterangan Opsional: Scan Barcode QR pada Gambar Samping & Link Maps Detail Destinasi */}
                        {paket.is_barcode_image && (
                          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                                <QrCode className="w-5 h-5" />
                              </div>
                              <p className="text-xs text-slate-700 leading-relaxed">
                                Scan QR Code pada gambar di samping atau klik
                                tombol berikut untuk detail destinasi paket
                                wisata.
                              </p>
                            </div>

                            {paket.barcode_map_url && (
                              <a
                                href={paket.barcode_map_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-colors shrink-0"
                              >
                                <MapPin className="w-3.5 h-3.5" />
                                <span>Buka Detail Rute / Maps</span>
                              </a>
                            )}
                          </div>
                        )}

                        {/* Tombol Opsional: Video Tutorial Paket Wisata (Modal Popup) */}
                        {paket.video_url && (
                          <div>
                            <button
                              type="button"
                              onClick={() => setActiveVideoPaket(paket)}
                              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#0f3456] text-xs font-bold transition-colors cursor-pointer"
                            >
                              <span className="w-6 h-6 rounded-full bg-[#ea7c1d] text-white flex items-center justify-center shrink-0">
                                <Play className="w-3 h-3 fill-white ml-0.5" />
                              </span>
                              <span>Tonton Video Tutorial Paket</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Footer Kartu: Harga Utama + Harga Kelompok Opsional & Tombol Pesan Sekarang */}
                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div
                          className={`flex-1 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
                            isPopuler
                              ? 'bg-orange-50/80 border border-orange-200/80'
                              : 'bg-slate-50 border border-slate-200/70'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                            <Tag
                              className={`w-3.5 h-3.5 ${
                                isPopuler ? 'text-[#ea7c1d]' : 'text-slate-400'
                              }`}
                            />
                            <span>Mulai dari</span>
                          </span>

                          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-right">
                            <div>
                              <span
                                className={`text-lg sm:text-xl font-extrabold ${
                                  isPopuler
                                    ? 'text-[#ea7c1d]'
                                    : 'text-[#0f3456]'
                                }`}
                              >
                                {paket.harga}
                              </span>
                              <span className="text-xs text-slate-500 ml-1">
                                {paket.satuan_harga}
                              </span>
                            </div>

                            {paket.harga_kelompok && (
                              <div className="pl-3 border-l border-slate-300/80">
                                <span className="text-sm sm:text-base font-extrabold text-[#0f3456]">
                                  {paket.harga_kelompok}
                                </span>
                                {paket.satuan_harga_kelompok && (
                                  <span className="text-xs text-slate-500 ml-1">
                                    {paket.satuan_harga_kelompok}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <a
                          href={`https://wa.me/${whatsappNumber}?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center justify-center gap-1.5 py-3.5 px-7 rounded-full text-xs sm:text-sm font-bold text-white shadow-sm transition-colors shrink-0 ${
                            isPopuler
                              ? 'bg-[#ea7c1d] hover:bg-[#d66d12]'
                              : 'bg-[#0f3456] hover:bg-[#09223a]'
                          }`}
                        >
                          <span>Pesan Sekarang</span>
                          <ChevronRight className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Box Rincian 4 Wahana Edukasi Rombongan */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0f3456]">
                Rincian 4 Wahana Edukasi Rombongan
              </h3>

              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs text-slate-500">
                Target Peserta:{' '}
                <strong className="text-[#0f3456] ml-1">
                  PAUD/TK, SD, SMP, SMA, Komunitas &amp; Instansi
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {wahanaEdukasiList.map((wahana) => (
                <div
                  key={wahana.nomor}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded-md bg-sky-100/80 text-sky-700 text-[11px] font-extrabold">
                        {wahana.nomor}
                      </span>
                      <h4 className="text-sm font-extrabold text-[#0f3456]">
                        {wahana.judul}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {wahana.deskripsi}
                    </p>
                  </div>

                  <p className={`text-[11px] font-bold ${wahana.tagColor}`}>
                    • {wahana.tag}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. AKTIVITAS YANG BISA DIPILIH & FASILITAS UMUM PAKET */}
      <section className="py-6 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Kolom Kiri (7 kolom): Aktivitas yang Bisa Dipilih */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                  RAGAM PETUALANGAN
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456] tracking-tight">
                  Aktivitas yang Bisa Dipilih
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Aktivitas menarik dan edukatif yang dapat disesuaikan dengan
                  kebutuhan
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {aktivitasPilihanList.map((item) => (
                  <div
                    key={item.judul}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3.5 shadow-2xs"
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl ${item.bgClass} flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        {renderAktivitasIcon(item.icon)}
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0f3456] leading-snug">
                        {item.judul}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {item.deskripsi}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Kolom Kanan (5 kolom): Fasilitas Umum Paket */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="space-y-2">
                  <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                    TERMASUK DI SEMUA PAKET
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456] tracking-tight">
                    Fasilitas Umum Paket
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Jaminan kenyamanan &amp; keselamatan terstandardisasi
                  </p>
                </div>

                <ul className="space-y-3">
                  {fasilitasUmumList.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs sm:text-sm font-semibold text-[#0f3456]"
                    >
                      <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Tanpa Biaya Tambahan</span>
                </span>
                <span className="text-slate-400 font-medium">
                  Didampingi Pemandu Resmi
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. RESERVATION STEPS SECTION */}
      <section className="py-8 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
              ALUR MUDAH &amp; CEPAT
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0f3456] tracking-tight">
              Cara Reservasi / Pemesanan
            </h2>
            <p className="text-sm text-slate-500">
              5 langkah sederhana untuk merencanakan liburan istimewa Anda di
              Desa Karangpakuan Sumedang
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {reservationSteps.map((step, index) => {
              const IconComponent = step.icon
              const isLast = index === reservationSteps.length - 1

              return (
                <div
                  key={step.nomor}
                  className="relative bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 text-center flex flex-col items-center space-y-3.5"
                >
                  {/* Bulatan Nomor */}
                  <div className="w-7 h-7 rounded-full bg-[#0f3456] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                    {step.nomor}
                  </div>

                  {/* Kotak Ikon */}
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 text-[#0f3456] flex items-center justify-center">
                    <IconComponent className="w-5 h-5" />
                  </div>

                  {/* Judul & Deskripsi */}
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-extrabold text-[#0f3456]">
                      {step.judul}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {step.deskripsi}
                    </p>
                  </div>

                  {/* Panah Penghubung Antar-Langkah di Desktop */}
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-400 items-center justify-center shadow-2xs"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* MODAL LIGHTBOX PEMUTAR VIDEO TUTORIAL PAKET WISATA */}
      {activeVideoPaket && activeVideoPaket.video_url && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveVideoPaket(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-[#0b192c] rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white">
                  Video Tutorial — {activeVideoPaket.judul}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  {activeVideoPaket.kategori_badge}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoPaket(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Tutup video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black flex items-center justify-center">
              {getYoutubeEmbedUrl(activeVideoPaket.video_url) ? (
                <iframe
                  src={getYoutubeEmbedUrl(activeVideoPaket.video_url) || ''}
                  title={`Video Tutorial ${activeVideoPaket.judul}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <video
                  src={activeVideoPaket.video_url}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}