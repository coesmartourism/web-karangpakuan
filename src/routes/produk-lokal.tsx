import { createFileRoute } from '@tanstack/react-router'
import {
  ChevronDown,
  ShoppingBag,
  Utensils,
  Sparkles,
  Home,
  Check,
} from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { getProdukLokalPageData } from '@/queries/produk-lokal'

interface ProductDisplayItem {
  id: number
  productName: string
  description: string
  priceAmount: string
  priceUnit: string
  rawPrice: string
  imageUrl?: string | null
}

// Data Default Produk (Fallback persis sesuai desain jika tabel produk_lokal D1 kosong)
const defaultProductList: ProductDisplayItem[] = [
  {
    id: 1,
    productName: 'Keripik Singkong',
    description:
      'Camilan renyah khas desa, dibuat dari singkong lokal pilihan. Diproses higienis dengan bumbu rempah tradisional tanpa bahan pengawet.',
    priceAmount: 'Rp15.000',
    priceUnit: '/ pack',
    rawPrice: 'Rp15.000 / pack',
    imageUrl: null,
  },
  {
    id: 2,
    productName: 'Selai Buah Desa',
    description:
      'Olahan buah lokal segar dengan rasa alami dan tanpa pengawet. Manis pas, cocok untuk olesan roti sarapan keluarga atau oleh-oleh sehat.',
    priceAmount: 'Rp20.000',
    priceUnit: '/ botol',
    rawPrice: 'Rp20.000 / botol',
    imageUrl: null,
  },
  {
    id: 3,
    productName: 'Anyaman Bambu',
    description:
      'Kerajinan tangan masyarakat dengan bahan alami dan ramah lingkungan. Dibuat rapi dan estetik untuk wadah serbaguna maupun cinderamata.',
    priceAmount: 'Rp35.000',
    priceUnit: '/ pcs',
    rawPrice: 'Rp35.000 / pcs',
    imageUrl: null,
  },
]

// 4 Kartu Kategori Statis (Hanya tampilan informasi, tidak bisa diklik)
const staticCategories = [
  {
    title: 'Olahan Pangan',
    subtitle: '(makanan & minuman)',
    icon: ShoppingBag,
    iconBg: 'bg-orange-50 text-[#ea7c1d]',
  },
  {
    title: 'Kuliner Khas',
    subtitle: '(makanan siap saji)',
    icon: Utensils,
    iconBg: 'bg-sky-50 text-sky-600',
  },
  {
    title: 'Kerajinan Lokal',
    subtitle: '(karya & suvenir)',
    icon: Sparkles,
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    title: 'Jasa & Layanan',
    subtitle: '(homestay, pemandu, dll.)',
    icon: Home,
    iconBg: 'bg-slate-100 text-[#0f3456]',
  },
]

function splitPriceAndUnit(rawPrice?: string | null): {
  amount: string
  unit: string
  full: string
} {
  if (!rawPrice || !rawPrice.trim()) {
    return { amount: 'Hubungi Admin', unit: '', full: 'Hubungi Admin' }
  }
  const slashIndex = rawPrice.indexOf('/')
  if (slashIndex !== -1) {
    return {
      amount: rawPrice.slice(0, slashIndex).trim(),
      unit: rawPrice.slice(slashIndex).trim(),
      full: rawPrice.trim(),
    }
  }
  return { amount: rawPrice.trim(), unit: '', full: rawPrice.trim() }
}

export const Route = createFileRoute('/produk-lokal')({
  loader: async () => await getProdukLokalPageData(),
  component: ProdukLokalPage,
})

function ProdukLokalPage() {
  const { whatsapp1, products } = Route.useLoaderData()

  const displayProducts: ProductDisplayItem[] =
    products.length > 0
      ? products.map((item) => {
          const parsedPrice = splitPriceAndUnit(item.price)
          return {
            id: item.id,
            productName: item.productName,
            description: item.description,
            priceAmount: parsedPrice.amount,
            priceUnit: parsedPrice.unit,
            rawPrice: parsedPrice.full,
            imageUrl: item.imageUrl,
          }
        })
      : defaultProductList

  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* 1. HERO SECTION PRODUK */}
      <PageHero
        badge="PRODUK & POTENSI LOKAL"
        title="Produk Unggulan"
        highlightedTitle="Desa Wisata Karang Pakuan"
        subtitle="Support Local Craft, Taste Authentic Heritage"
        description="Dukung produk unggulan, kuliner khas, dan karya kreatif autentik masyarakat Desa Karang Pakuan untuk turut memajukan ekonomi kreatif lokal."
        imageSrc="/images/Heroimage.png"
        bottomFadeColor="#F8FAFC"
      >
        <a
          href="#katalog-produk"
          className="inline-flex items-center gap-2 bg-[#ea7c1d] hover:bg-[#d66d12] text-white font-sans text-sm font-semibold px-6 py-3 rounded-full shadow-lg transition-all cursor-pointer"
        >
          <span>Lihat Produk</span>
          <ChevronDown className="w-4 h-4" />
        </a>

        <a
          href={`https://wa.me/${whatsapp1}?text=Halo%20Desa%20Wisata%20Karang%20Pakuan,%20saya%20ingin%20memesan%20produk%20lokal%20UMKM.`}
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

      {/* 2. MAIN CONTENT PRODUK */}
      <section
        id="katalog-produk"
        className="pt-8 pb-12 bg-[#F8FAFC] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* A. Card Header Eksplorasi Lengkap */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                EKSPLORASI LENGKAP
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456] tracking-tight">
                Ragam Produk Lokal Kami
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Kekayaan kreasi warga lokal yang siap memanjakan Anda
              </p>
            </div>

            <div className="lg:max-w-md lg:border-l lg:border-slate-200 lg:pl-8">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Berbagai produk hasil karya dan potensi masyarakat Desa Karang
                Pakuan, mulai dari olahan pangan, kuliner khas, hingga
                kerajinan lokal berkualitas tinggi.
              </p>
            </div>
          </div>

          {/* B. Kategori Produk (Statis / Non-Interaktif) */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                  KATEGORI PILIHAN
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456] tracking-tight">
                  Kategori Produk
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Temukan ragam potensi terbaik dari Karang Pakuan
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 select-none">
              {staticCategories.map((cat) => {
                const IconComponent = cat.icon
                return (
                  <div
                    key={cat.title}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 text-center flex flex-col items-center justify-center space-y-2.5"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${cat.iconBg}`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0f3456]">
                        {cat.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* C. Produk Unggulan Desa */}
          <div className="space-y-5">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.16em] uppercase bg-sky-50 border border-sky-200/80 text-[#0f3456]">
                PRODUK UNGGULAN
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f3456] tracking-tight">
                Produk Unggulan Desa
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {displayProducts.map((product) => {
                const waOrderUrl = `https://wa.me/${whatsapp1}?text=${encodeURIComponent(
                  `Halo Desa Wisata Karang Pakuan, saya ingin memesan produk *${product.productName}* (${product.rawPrice}).`,
                )}`

                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-2xs hover:shadow-md transition-shadow flex flex-col"
                  >
                    {/* Area Gambar Produk */}
                    <div className="relative h-60 w-full bg-[#06090e]">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0d131f] via-[#06090e] to-[#020306]" />
                      )}
                    </div>

                    {/* Konten & Tombol Harga */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-lg sm:text-xl font-bold text-[#0f3456]">
                          {product.productName}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      <a
                        href={waOrderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 bg-[#0a365c] hover:bg-[#0f487a] text-white text-xs sm:text-sm font-bold py-3 px-4 rounded-xl transition-colors shadow-2xs"
                      >
                        <span>{product.priceAmount}</span>
                        {product.priceUnit && (
                          <span className="font-normal text-sky-200">
                            {product.priceUnit}
                          </span>
                        )}
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* D. Banner Layanan Pemesanan Langsung */}
          <div className="rounded-3xl bg-gradient-to-br from-[#174873] via-[#133e63] to-[#0d2d4a] text-white p-7 sm:p-10 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Kiri */}
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold tracking-[0.15em] uppercase text-sky-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                LAYANAN PEMESANAN LANGSUNG
              </span>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Tertarik Memesan Produk?
              </h2>

              <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-xl">
                Hubungi pengelola UMKM Desa Karang Pakuan melalui kontak WhatsApp
                resmi di bawah untuk pemesanan jumlah banyak, oleh-oleh suvenir
                acara, kemitraan, atau konsultasi produk.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-white">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Produk Asli Warga Desa</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-white">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Bisa Kirim ke Luar Kota</span>
                </span>
              </div>
            </div>

            {/* Kanan: Card Layanan Cepat Tanggap */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-6 text-center space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center mx-auto">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                  </svg>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">
                    Layanan Cepat Tanggap
                  </h3>
                  <p className="text-xs text-sky-100/80 leading-relaxed">
                    Langsung terhubung dengan admin layanan produk desa untuk
                    pemesanan dan konsultasi.
                  </p>
                </div>

                <a
                  href={`https://wa.me/${whatsapp1}?text=Halo%20Admin%20UMKM%20Desa%20Wisata%20Karang%20Pakuan,%20saya%20ingin%20konsultasi%20dan%20memesan%20produk%20desa.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm font-bold py-3 px-5 rounded-xl shadow-md transition-colors"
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
                  <span>Pesan via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}