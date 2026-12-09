import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  ChevronDown,
  Clock,
  Building2,
  MapPin,
} from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { getArticleDetailBySlug } from '@/queries/informasi'

interface RichArticleFallback {
  slug: string
  category: string
  title: string
  author: string
  displayDate: string
  timeLabel: string
  imageCaption: string
  imageUrl?: string | null
  leadSummary: string
  introParagraph: string
  subSection1Title: string
  subSection1Paragraphs: string[]
  quoteText: string
  subSection2Title: string
  subSection2Paragraphs: string[]
  commitmentsTitle: string
  commitmentsIntro: string
  commitments: {
    number: number
    title: string
    description: string
  }[]
}

const richDefaultArticle: RichArticleFallback = {
  slug: 'musyawarah-akbar-warga-karang-pakuan',
  category: 'AGENDA & PROGRAM DESA',
  title:
    'Musyawarah Akbar Warga Karang Pakuan: Sinergi Pelestarian Budaya Sunda dan Penguatan Ekonomi Masyarakat',
  author: 'Tim Humas & Kominfo Desa',
  displayDate: 'Rabu, 10 November 2026',
  timeLabel: '09.30 WIB',
  imageCaption:
    'Kepala Desa Karang Pakuan bersama jajaran perangkat dan warga dalam sesi musyawarah strategis di Balai Desa untuk membahas pelestarian budaya Sunda dan penguatan ekonomi UMKM setempat.',
  imageUrl: null,
  leadSummary:
    'KARANG PAKUAN, SUMEDANG — Pemerintah Desa Karang Pakuan menyelenggarakan Musyawarah Akbar Warga bertajuk Rembug Sauyunan di pelataran Balai Desa, dihadiri lebih dari dua ratus perwakilan rukun tetangga, tokoh adat, pemuda Karang Taruna, dan pelaku industri kreatif lokal. Forum akbar tahunan ini menyepakati peta jalan pelestarian kearifan lokal Sunda yang dipadukan dengan akselerasi ekonomi mandiri berbasis komoditas dan wisata desa.',
  introParagraph:
    'Musyawarah yang dibuka sejak pukul delapan pagi ini berlangsung dalam suasana hangat dan penuh keakraban khas Sunda. Kepala Desa Karang Pakuan dalam sambutannya menekankan bahwa kemajuan desa tidak boleh menggerus akar tradisi yang telah diwariskan secara turun-temurun. Sebaliknya, nilai-nilai gotong royong dan budaya lokal harus menjadi fondasi utama dalam membangun kemandirian ekonomi masyarakat.',
  subSection1Title: 'Memperkokoh Identitas Budaya Sunda di Era Digital',
  subSection1Paragraphs: [
    'Dalam pemaparannya, tokoh adat menekankan bahwa modernisasi teknologi seharusnya menjadi jembatan untuk memperkenalkan budaya Sunda kepada generasi muda dan wisatawan luas. Program regenerasi kesenian seperti gamelan, degung, pencak silat, serta upacara adat Seren Taun akan diintegrasikan ke dalam kalender wisata edukasi desa.',
    'Generasi muda Karang Taruna Desa Karang Pakuan menyambut baik gagasan ini. Mereka siap mengambil peran aktif dalam mendokumentasikan sejarah lokal, merancang tur budaya berbasis cerita rakyat, serta mengelola promosi digital agar kearifan lokal dapat dikenal hingga tingkat nasional.',
  ],
  quoteText:
    '“Kebersamaan dan gotong royong adalah ruh kemajuan desa kita. Ketika adat, tradisi, dan kemandirian ekonomi berjalan berdampingan, Karang Pakuan akan semakin berdaya dan bermartabat.”',
  subSection2Title: 'Pemberdayaan Ekonomi Berbasis Kerajinan dan Seni Tradisi',
  subSection2Paragraphs: [
    'Aspek kedua yang menjadi sorotan utama dalam musyawarah adalah penguatan ekonomi kreatif masyarakat yang terhubung langsung dengan ekosistem wisata. Pemerintah Desa bersama BUMDes dan Pokdarwis Karang Pakuan sepakat memfasilitasi sentra produksi kerajinan anyaman bambu, olahan pangan lokal, serta galeri cinderamata bagi pengunjung.',
    'Pelaku usaha UMKM juga akan mendapatkan pendampingan kurasi kualitas produk, desain kemasan modern beridentitas budaya lokal, serta akses pembiayaan mikro tanpa bunga melalui alokasi dana bergulir desa pada tahun anggaran mendatang.',
  ],
  commitmentsTitle: 'Tiga Komitmen Utama Hasil Rembug Warga',
  commitmentsIntro:
    'Forum yang ditutup dengan doa bersama dan makan liwet berjamaah ini menghasilkan tiga keputusan strategis yang akan direalisasikan secara bertahap sepanjang tahun:',
  commitments: [
    {
      number: 1,
      title: 'Pembentukan Bale Budaya Pakuan Sejahtera',
      description:
        'Pembangunan pusat latihan gamelan, tari jaipong, dan workshop anyaman bambu terpadu di atas tanah kas desa seluas 1.200 meter persegi dengan target penyelesaian kuartal kedua 2027.',
    },
    {
      number: 2,
      title: 'Penyelenggaraan Festival Seren Taun Tahunan Tingkat Desa',
      description:
        'Pengukuhan kalender tahunan Seren Taun sebagai pesta panen dan festival pariwisata desa yang melibatkan seluruh rukun warga, pelaku kesenian, serta promosi kuliner Sunda autentik.',
    },
    {
      number: 3,
      title: 'Alokasi 15% APBDes untuk Dana Bergulir Kelompok Pengrajin',
      description:
        'Penguatan modal kerja BUMDes khusus permodalan tanpa bunga bagi ibu-ibu pengrajin anyaman pandan dan produsen makanan ringan lokal demi memutus jerat pinjaman ilegal.',
    },
  ],
}

const defaultRelatedCards = [
  {
    id: 101,
    slug: 'festival-seren-taun-gelar-budaya-sunda',
    displayDate: '10 NOV 2026',
    category: 'AGENDA DESA',
    title: 'Festival Seren Taun & Gelar Budaya Sunda',
    summary:
      'Rangkaian upacara syukur hasil panen warga dengan kirab budaya, pentas calung, dan kuliner khas Sunda.',
    imageUrl: null,
  },
  {
    id: 102,
    slug: 'pelatihan-digital-marketing-umkm-desa',
    displayDate: '11 NOV 2026',
    category: 'FESTIVAL',
    title: 'Pelatihan Digital Marketing UMKM Desa',
    summary:
      'Pendampingan foto produk dan pemasaran daring bagi pengrajin anyaman bambu serta produsen gula aren lokal.',
    imageUrl: null,
  },
  {
    id: 103,
    slug: 'pelatihan-konservasi-kerja-bakti-sungai',
    displayDate: '15 NOV 2026',
    category: 'EKONOMI & UMKM',
    title: 'Pelatihan Konservasi & Kerja Bakti Sungai',
    summary:
      'Aksi gotong royong pembersihan aliran sungai Cipacap serta penanaman bibit pohon produktif bersama warga.',
    imageUrl: null,
  },
]

export interface ParsedArticleBody {
  caption: string
  eventTime: string
  eventLocation: string
  body: string
}

export function parseStoredArticleContent(
  rawContent: string | null | undefined,
  fallbackSummary = '',
): ParsedArticleBody {
  const raw = (rawContent || '').trim()
  if (!raw) {
    return {
      caption: '',
      eventTime: '',
      eventLocation: fallbackSummary,
      body: '',
    }
  }

  let caption = ''
  let eventTime = ''
  let eventLocation = ''
  const remainingLines: string[] = []

  const lines = raw.split('\n')
  for (const line of lines) {
    if (line.startsWith('Caption Foto:')) {
      caption = line.replace('Caption Foto:', '').trim()
    } else if (line.startsWith('Waktu Pelaksanaan:')) {
      const rest = line.replace('Waktu Pelaksanaan:', '').trim()
      // Menangani format lama yang mungkin menyatu dalam 1 baris: "13.00 WIB Lokasi Acara: Ruang Dosen"
      if (rest.includes('Lokasi Acara:')) {
        const [tPart, lPart] = rest.split('Lokasi Acara:')
        eventTime = tPart.trim()
        eventLocation = lPart.trim()
      } else {
        eventTime = rest
      }
    } else if (line.startsWith('Lokasi Acara:')) {
      eventLocation = line.replace('Lokasi Acara:', '').trim()
    } else {
      remainingLines.push(line)
    }
  }

  return {
    caption,
    eventTime,
    eventLocation: eventLocation || fallbackSummary,
    body: remainingLines.join('\n').trim(),
  }
}

export const Route = createFileRoute('/berita/$slug')({
  loader: async ({ params }) =>
    await getArticleDetailBySlug({ data: params.slug }),
  component: BeritaDetailPage,
})

function BeritaDetailPage() {
  const { whatsapp1, article, relatedArticles } = Route.useLoaderData()

  const isFromDb = Boolean(article)
  const displayTitle = article?.title || richDefaultArticle.title
  const displayCategory = article?.category || richDefaultArticle.category
  const displayDate = article?.displayDate || richDefaultArticle.displayDate
  const displayLead = article?.summary || richDefaultArticle.leadSummary
  const displayImageUrl = article?.imageUrl || richDefaultArticle.imageUrl
  const isAgenda = displayCategory.toUpperCase().includes('AGENDA')

  const parsedDb = parseStoredArticleContent(
    article?.content,
    article?.summary || '',
  )

  const displayCaption = isFromDb
    ? parsedDb.caption
    : richDefaultArticle.imageCaption

  const displayTimeLabel = isFromDb
    ? parsedDb.eventTime || 'Publikasi Resmi Desa'
    : richDefaultArticle.timeLabel

  const isHtmlBody = /<[a-z][\s\S]*>/i.test(parsedDb.body)

  const dbContentParagraphs =
    !isHtmlBody && parsedDb.body
      ? parsedDb.body
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
      : []

  const hasCustomDbContent = Boolean(parsedDb.body)

  const otherArticles =
    relatedArticles.length > 0 ? relatedArticles : defaultRelatedCards

  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* 1. HERO SECTION */}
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
          href="#konten-berita"
          className="inline-flex items-center gap-2 bg-[#ea7c1d] hover:bg-[#d66d12] text-white font-sans text-sm font-semibold px-6 py-3 rounded-full shadow-lg transition-all cursor-pointer"
        >
          <span>{isAgenda ? 'Lihat Detail Agenda' : 'Baca Artikel'}</span>
          <ChevronDown className="w-4 h-4" />
        </a>

        <a
          href={`https://wa.me/${whatsapp1}?text=Halo%20Desa%20Wisata%20Karang%20Pakuan,%20saya%20ingin%20bertanya%20mengenai%20${encodeURIComponent(displayTitle)}.`}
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

      {/* 2. ARTICLE / AGENDA SECTION */}
      <article
        id="konten-berita"
        className="pt-6 pb-16 bg-[#F8FAFC] scroll-mt-20"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Tombol Kembali + Badge Kategori */}
          <div className="space-y-4">
            <Link
              to="/informasi-kontak"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f3456] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Informasi &amp; Kontak</span>
            </Link>

            <div>
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.15em] uppercase border ${
                  isAgenda
                    ? 'bg-amber-50 border-amber-200/80 text-[#ea7c1d]'
                    : 'bg-sky-50 border-sky-200/80 text-[#0f3456]'
                }`}
              >
                {displayCategory}
              </span>
            </div>

            {/* Judul Utama */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0f3456] leading-tight tracking-tight">
              {displayTitle}
            </h1>

            {/* Bar Penulis & Waktu Publikasi */}
            <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3.5 flex items-center gap-3.5 shadow-2xs">
              <div className="w-10 h-10 rounded-full bg-[#0f3456] text-white flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0f3456] truncate">
                  {richDefaultArticle.author}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{displayDate}</span>
                  </span>
                  {displayTimeLabel && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{displayTimeLabel}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Gambar Utama Artikel + Caption (Dinamis dari Admin) */}
          <figure className="space-y-3">
            <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden bg-[#06090e] shadow-md">
              {displayImageUrl ? (
                <img
                  src={displayImageUrl}
                  alt={displayTitle}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0d131f] via-[#06090e] to-[#020306]" />
              )}

              <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-xs border border-white/10 text-[11px] font-medium text-slate-200">
                <Camera className="w-3.5 h-3.5 text-sky-400" />
                <span>Dokumentasi Pemdes Karang Pakuan</span>
              </div>
            </div>

            {displayCaption && (
              <figcaption className="flex items-start gap-2 text-xs text-slate-500 leading-relaxed px-1">
                <span className="w-2 h-2 rounded-full bg-[#ea7c1d] mt-1.5 shrink-0" />
                <span>{displayCaption}</span>
              </figcaption>
            )}
          </figure>

          {/* KONTEN KHUSUS AGENDA DESA (Bertingkat ke Bawah) */}
          {isFromDb && isAgenda ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-2xs space-y-5">
              <div className="space-y-3.5 text-sm sm:text-base">
                <div className="flex flex-col gap-1 pb-3.5 border-b border-slate-200/70">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ea7c1d]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Waktu Pelaksanaan :</span>
                  </span>
                  <p className="font-bold text-[#0f3456]">
                    {displayDate}
                    {parsedDb.eventTime ? ` • ${parsedDb.eventTime}` : ''}
                  </p>
                </div>

                <div className="flex flex-col gap-1 pb-3.5 border-b border-slate-200/70">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ea7c1d]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Lokasi Acara :</span>
                  </span>
                  <p className="font-bold text-[#0f3456]">
                    {parsedDb.eventLocation || displayLead}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#ea7c1d]">
                    Deskripsi Agenda :
                  </span>
                  {isHtmlBody ? (
                    <div
                      className="prose prose-slate max-w-none text-sm sm:text-base text-slate-600 leading-relaxed [&_img]:rounded-2xl [&_img]:my-4 [&_img]:max-h-[460px] [&_img]:w-auto [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                      dangerouslySetInnerHTML={{ __html: parsedDb.body }}
                    />
                  ) : (
                    <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                      {parsedDb.body || displayLead}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Kotak Lead Summary untuk Berita */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
                <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
                  {displayLead}
                </p>
              </div>

              {/* Isi Utama Artikel Berita */}
              {hasCustomDbContent ? (
                isHtmlBody ? (
                  <div
                    className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed [&_p]:mb-4 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-[#0f3456] [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#0f3456] [&_h3]:mt-5 [&_h3]:mb-2 [&_strong]:font-bold [&_b]:font-bold [&_em]:italic [&_i]:italic [&_u]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 [&_img]:rounded-2xl [&_img]:my-5 [&_img]:max-h-[480px] [&_img]:w-full [&_img]:object-cover [&_img]:shadow-sm"
                    dangerouslySetInnerHTML={{ __html: parsedDb.body }}
                  />
                ) : (
                  <div className="space-y-5 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {dbContentParagraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                )
              ) : (
                <div className="space-y-8 text-sm sm:text-base text-slate-600 leading-relaxed">
                  <p>{richDefaultArticle.introParagraph}</p>

                  {/* Subjudul 1 */}
                  <section className="space-y-3.5">
                    <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-extrabold text-[#0f3456]">
                      <span className="w-1 h-6 rounded-full bg-[#ea7c1d] shrink-0" />
                      <span>{richDefaultArticle.subSection1Title}</span>
                    </h2>
                    {richDefaultArticle.subSection1Paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </section>

                  {/* Blockquote Kutipan */}
                  <blockquote className="rounded-2xl bg-sky-50/90 border border-sky-200/80 px-6 py-5">
                    <p className="text-sm sm:text-base font-bold italic text-[#0f3456] leading-relaxed">
                      {richDefaultArticle.quoteText}
                    </p>
                  </blockquote>

                  {/* Subjudul 2 */}
                  <section className="space-y-3.5">
                    <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-extrabold text-[#0f3456]">
                      <span className="w-1 h-6 rounded-full bg-[#ea7c1d] shrink-0" />
                      <span>{richDefaultArticle.subSection2Title}</span>
                    </h2>
                    {richDefaultArticle.subSection2Paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </section>

                  {/* Subjudul 3: Tiga Komitmen Utama */}
                  <section className="space-y-4">
                    <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-extrabold text-[#0f3456]">
                      <span className="w-1 h-6 rounded-full bg-[#ea7c1d] shrink-0" />
                      <span>{richDefaultArticle.commitmentsTitle}</span>
                    </h2>
                    <p>{richDefaultArticle.commitmentsIntro}</p>

                    <div className="space-y-3 pt-1">
                      {richDefaultArticle.commitments.map((item) => (
                        <div
                          key={item.number}
                          className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-1.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-sky-100 text-[#0f3456] text-xs font-extrabold flex items-center justify-center shrink-0">
                              {item.number}
                            </span>
                            <h3 className="text-sm sm:text-base font-bold text-[#0f3456]">
                              {item.number}. {item.title}
                            </h3>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-8.5">
                            {item.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}
            </>
          )}

          {/* Bagian Bawah: Berita & Agenda Lainnya */}
          <div className="pt-8 border-t border-slate-200/80 space-y-6">
            <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-extrabold text-[#0f3456]">
              <span className="w-1 h-6 rounded-full bg-[#ea7c1d] shrink-0" />
              <span>Berita &amp; Agenda Lainnya</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {otherArticles.map((item) => (
                <Link
                  key={item.id}
                  to="/berita/$slug"
                  params={{ slug: item.slug }}
                  className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-2xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#072643] overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0c3963] to-[#061d33] group-hover:scale-105 transition-transform duration-300" />
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold tracking-wider text-[#ea7c1d] uppercase">
                        {item.displayDate} • {item.category}
                      </p>
                      <h3 className="text-sm font-bold text-[#0f3456] group-hover:text-[#ea7c1d] transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="flex justify-end pt-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f3456] group-hover:text-[#ea7c1d] transition-colors">
                        <span>Lihat Detail</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  )
}