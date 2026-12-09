import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  CalendarX2,
} from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { getInformasiPageData } from '@/queries/informasi'
import { parseStoredArticleContent } from '@/routes/berita.$slug'

export interface BeritaCardItem {
  id: number
  slug: string
  title: string
  category: string
  displayDate: string
  summary: string
  content: string
  imageUrl?: string | null
}

export interface AgendaCardItem {
  id: number
  slug: string
  day: string
  month: string
  title: string
  location: string
  fullDate: string
  time: string
  description: string
}

const faqList = [
  {
    question: 'Bagaimana cara melakukan reservasi paket wisata?',
    answer:
      'Anda dapat memilih paket wisata yang diinginkan pada halaman Paket Wisata, lalu klik tombol "Pesan Sekarang" untuk langsung terhubung dengan WhatsApp admin pengelola resmi. Tim kami akan membantu menyepakati jadwal kunjungan, jumlah peserta, serta detail fasilitas.',
  },
  {
    question: 'Berapa harga tiket masuk BMD?',
    answer:
      'Tiket masuk kawasan ODTW Basisir Muda Demang (BMD) sebesar Rp10.000 per orang dengan jam operasional setiap hari pukul 08.00 – 17.00 WIB (khusus spot sunset hingga pukul 18.00 WIB).',
  },
  {
    question: 'Fasilitas apa saja yang tersedia di desa wisata?',
    answer:
      'Tersedia area parkir luas, toilet bersih, gazebo santai tepi waduk, warung kuliner khas warga, musholla, area camping ground, aula pertemuan, serta pendampingan pemandu lokal terverifikasi.',
  },
]

const ITEMS_PER_PAGE = 6

export const Route = createFileRoute('/informasi-kontak')({
  loader: async () => await getInformasiPageData(),
  component: InformasiKontakPage,
})

function InformasiKontakPage() {
  const { whatsapp1, articles } = Route.useLoaderData()

  const sourceArticles: BeritaCardItem[] = articles

  // State Pagination Berita & Agenda Terbaru
  const [currentPage, setCurrentPage] = useState(1)
  const totalItems = sourceArticles.length
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE
  const paginatedArticles = sourceArticles.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  )

  // Ambil item agenda dari D1 (kategori mengandung 'AGENDA')
  const dbAgendas = sourceArticles.filter((item) =>
    item.category.toUpperCase().includes('AGENDA'),
  )

  const agendaItems: AgendaCardItem[] = dbAgendas.slice(0, 3).map((item) => {
    const parts = item.displayDate.trim().split(/\s+/)
    const parsed = parseStoredArticleContent(item.content, item.summary)
    return {
      id: item.id,
      slug: item.slug,
      day: parts[0] || '01',
      month: (parts[1] || 'JAN').slice(0, 3).toUpperCase(),
      title: item.title,
      location: parsed.eventLocation || item.summary || 'Desa Wisata Karang Pakuan',
      fullDate: item.displayDate,
      time: parsed.eventTime || '08.00 – 16.00 WIB',
      description: parsed.body || item.summary,
    }
  })

  // State Accordion FAQ
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx))
  }

  // Helper nomor halaman pagination
  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    if (safePage <= 3) {
      return [1, 2, 3, 4, '...', totalPages] as const
    }
    if (safePage >= totalPages - 2) {
      return [
        1,
        '...',
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ] as const
    }
    return [
      1,
      '...',
      safePage - 1,
      safePage,
      safePage + 1,
      '...',
      totalPages,
    ] as const
  }

  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* 1. HERO SECTION INFORMASI */}
      <PageHero
        badge="INFORMASI & KONTAK"
        title="Pusat Informasi"
        highlightedTitle="Desa Wisata Karang Pakuan"
        subtitle="Stay Updated, Connect With Us"
        description="Temukan kabar terkini, jadwal acara desa, hingga panduan akses lokasi, atau hubungi pengelola kami langsung untuk merencanakan kunjungan Anda."
        imageSrc="/images/Heroimage.png"
        bottomFadeColor="#F8FAFC"
      >
        <a
          href="#berita-agenda"
          className="inline-flex items-center gap-2 bg-[#ea7c1d] hover:bg-[#d66d12] text-white font-sans text-sm font-semibold px-6 py-3 rounded-full shadow-lg transition-all cursor-pointer"
        >
          <span>Jelajahi Wisata</span>
          <ChevronDown className="w-4 h-4" />
        </a>

        <a
          href={`https://wa.me/${whatsapp1}?text=Halo%20Desa%20Wisata%20Karang%20Pakuan,%20saya%20ingin%20bertanya%20tentang%20informasi%20kunjungan.`}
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
          <span>Hubungi Kami</span>
        </a>
      </PageHero>

      {/* 2. CONTAINER INFORMASI: BERITA & AGENDA TERBARU */}
      <section
        id="berita-agenda"
        className="pt-8 pb-8 bg-[#F8FAFC] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
              INFORMASI TERKINI
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0f3456] tracking-tight">
              Berita &amp; Agenda Terbaru
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Ikuti kabar teranyar mengenai tata kelola desa, promosi atraksi
              budaya Sunda, inisiatif lingkungan, dan agenda kemasyarakatan
              Karang Pakuan.
            </p>
          </div>

          {totalItems === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0f3456] flex items-center justify-center mx-auto">
                <Newspaper className="w-6 h-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0f3456]">
                Belum Ada Berita Maupun Agenda Terbaru
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Saat ini pengelola Desa Wisata Karang Pakuan belum
                mempublikasikan berita atau warta kegiatan desa. Silakan cek
                kembali halaman ini secara berkala untuk pembaruan informasi
                terbaru.
              </p>
            </div>
          ) : (
            <>
              {/* Grid Kartu Berita (3 Kolom) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {paginatedArticles.map((item) => (
                  <Link
                    key={item.id}
                    to="/berita/$slug"
                    params={{ slug: item.slug }}
                    className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-2xs hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative h-56 w-full bg-[#06090e] overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0d131f] via-[#06090e] to-[#020306] group-hover:scale-105 transition-transform duration-300" />
                      )}
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold tracking-wider text-[#ea7c1d] uppercase">
                          {item.displayDate} • {item.category}
                        </p>
                        <h3 className="text-lg sm:text-xl font-bold text-[#0f3456] group-hover:text-[#ea7c1d] transition-colors">
                          {item.title}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-500 line-clamp-2">
                        {item.summary}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Bar Pagination Bawah */}
              <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
                <p className="text-xs sm:text-sm text-slate-500">
                  Menampilkan{' '}
                  <strong className="font-bold text-[#0f3456]">
                    {startIndex + 1}–
                    {Math.min(startIndex + ITEMS_PER_PAGE, totalItems)}
                  </strong>{' '}
                  dari{' '}
                  <strong className="font-bold text-[#0f3456]">
                    {totalItems}
                  </strong>{' '}
                  warta &amp; agenda desa
                </p>

                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-45 disabled:pointer-events-none text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Sebelumnya</span>
                  </button>

                  {getPageNumbers().map((page, index) =>
                    page === '...' ? (
                      <span
                        key={`ellipsis-${index}`}
                        className="px-2 text-xs font-bold text-slate-400"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          safePage === page
                            ? 'bg-[#0f3456] text-white shadow-xs'
                            : 'bg-sky-50/80 hover:bg-sky-100 text-[#0f3456]'
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-50/80 hover:bg-sky-100 disabled:opacity-45 disabled:pointer-events-none text-xs font-semibold text-[#0f3456] transition-colors cursor-pointer"
                  >
                    <span>Selanjutnya</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 3. MAIN CONTENT INFORMASI: AGENDA KEGIATAN & FAQ */}
      <section className="py-6 pb-12 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Kolom Kiri (6 kolom): Agenda Kegiatan */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 flex flex-col space-y-6">
              <div className="space-y-2">
                <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                  JADWAL ACARA
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456] tracking-tight">
                  Agenda Kegiatan
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Catat jadwal kegiatan budaya, edukasi, dan acara seru
                  mendatang di desa kami
                </p>
              </div>

              {agendaItems.length === 0 ? (
                <div className="flex-1 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center flex flex-col items-center justify-center space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0f3456] flex items-center justify-center">
                    <CalendarX2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0f3456]">
                    Belum Ada Agenda Kegiatan
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                    Saat ini belum ada jadwal acara atau agenda kegiatan desa
                    yang diumumkan.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {agendaItems.map((agenda) => (
                    <Link
                      key={agenda.id}
                      to="/berita/$slug"
                      params={{ slug: agenda.slug }}
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:border-sky-200 hover:shadow-xs p-3.5 transition-all"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-sky-50/90 border border-sky-200/80 flex flex-col items-center justify-center shrink-0">
                          <span className="text-sm font-extrabold text-[#0f3456] leading-none">
                            {agenda.day}
                          </span>
                          <span className="text-[10px] font-bold text-sky-700 uppercase mt-1">
                            {agenda.month}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-bold text-[#0f3456] group-hover:text-[#ea7c1d] transition-colors truncate">
                            {agenda.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            {agenda.location} • {agenda.time}
                          </p>
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0f3456] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Kolom Kanan (6 kolom): Pertanyaan Umum (FAQ) */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                  PUSAT BANTUAN
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456] tracking-tight">
                  Pertanyaan Umum (FAQ)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Temukan jawaban cepat seputar reservasi tiket, fasilitas, dan
                  panduan kunjungan
                </p>
              </div>

              <div className="space-y-3.5">
                {faqList.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx
                  return (
                    <div
                      key={faq.question}
                      className="rounded-2xl border border-slate-200/80 bg-slate-50/60 overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFaq(idx)}
                        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer hover:bg-slate-100/70 transition-colors"
                      >
                        <span className="text-sm font-bold text-[#0f3456]">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 bg-white">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}