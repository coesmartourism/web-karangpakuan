import { createServerFn } from '@tanstack/react-start'
import { getDrizzle } from '@/lib/bindings'
import { DEFAULT_WHATSAPP, getWhatsappNumber } from '@/queries/shared'

export interface PaketWisataItem {
  id: number
  slug: string
  kategori_badge: string
  badge_dot_color: 'sky' | 'emerald' | 'orange'
  sub_lokasi: string
  rating: string
  jumlah_ulasan: string
  judul: string
  deskripsi: string
  durasi: string
  kapasitas: string
  harga: string
  satuan_harga: string
  is_populer: number
  label_highlight?: string | null
  fasilitas: string[]
  image_url?: string | null
}

interface PaketWisataRow {
  id: number
  slug: string
  kategori_badge: string
  badge_dot_color: string | null
  sub_lokasi: string
  rating: string | null
  jumlah_ulasan: string | null
  judul: string
  deskripsi: string
  durasi: string
  kapasitas: string
  harga: string
  satuan_harga: string | null
  is_populer: number
  label_highlight: string | null
  fasilitas_json: string
  image_url: string | null
}

// Data Default (Fallback persis sesuai desain jika D1 belum diisi Admin)
const defaultPaketList: PaketWisataItem[] = [
  {
    id: 1,
    slug: 'paket-karangpakuan-bites',
    kategori_badge: 'Kuliner & UMKM Lokal',
    badge_dot_color: 'sky',
    sub_lokasi: 'Waduk Jatigede & BMD',
    rating: '4.8',
    jumlah_ulasan: '120+ ulasan',
    judul: 'Paket Karangpakuan Bites',
    deskripsi:
      'Wisata alam, kuliner khas desa (nasi liwet), mengenal UMKM lokal, menikmati panorama Waduk Jatigede, dan mencicipi produk khas desa.',
    durasi: '± 4 – 5 Jam',
    kapasitas: '10 – 30 Orang',
    harga: 'Rp75.000',
    satuan_harga: '/ orang',
    is_populer: 0,
    label_highlight: null,
    fasilitas: [
      'Tiket masuk wisata ODTW Basisir Muda Demang (BMD)',
      'Pemandu wisata lokal terverifikasi',
      'Wisata dan menikmati panorama alam Waduk Jatigede',
      'Pengalaman kuliner khas desa (paket nasi liwet)',
      'Pengenalan produk UMKM lokal Desa Karangpakuan',
      'Edukasi dan pengalaman mengenal proses produksi kuliner lokal',
      'Kesempatan mencicipi produk UMKM lokal',
      'Area bersantai dan menikmati suasana alam',
      'Dokumentasi kegiatan bersama rombongan',
    ],
    image_url: null,
  },
  {
    id: 2,
    slug: 'paket-karangpakuan-budaya',
    kategori_badge: 'Ziarah & Budaya',
    badge_dot_color: 'emerald',
    sub_lokasi: 'Kearifan Lokal Cipaku',
    rating: '4.9',
    jumlah_ulasan: '95+ ulasan',
    judul: 'Paket Karangpakuan Budaya',
    deskripsi:
      'Wisata alam, ziarah sejarah ke Kabuyutan Astana Gede Cipaku, mengenal asal-usul desa, tradisi leluhur, dan nilai kearifan lokal.',
    durasi: '± 1 Hari Penuh',
    kapasitas: '10 – 50 Orang',
    harga: 'Rp100.000',
    satuan_harga: '/ orang',
    is_populer: 0,
    label_highlight: null,
    fasilitas: [
      'Tiket masuk wisata ODTW Basisir Muda Demang (BMD)',
      'Pemandu wisata lokal terverifikasi',
      'Wisata dan menikmati panorama alam Waduk Jatigede',
      'Kunjungan wisata ziarah Kabuyutan Astana Gede Cipaku',
      'Pemandu atau narasumber pengenalan sejarah dan budaya lokal',
      'Edukasi sejarah dan asal-usul Desa Karangpakuan',
      'Pengenalan nilai-nilai tradisi dan kearifan lokal masyarakat',
      'Area bersantai dan menikmati suasana alam',
      'Dokumentasi kegiatan bersama rombongan',
    ],
    image_url: null,
  },
  {
    id: 3,
    slug: 'paket-karangpakuan-edugreen',
    kategori_badge: 'Edukasi Rombongan',
    badge_dot_color: 'orange',
    sub_lokasi: '4 Wahana Terpadu',
    rating: '5.0',
    jumlah_ulasan: '180+ ulasan',
    judul: 'Paket Karangpakuan EduGreen',
    deskripsi:
      'Program edukasi komprehensif 4 wahana: BMD (alam), Kampung Tohaga (tani), WISDOM (peternakan domba), dan Bank Sampah Berhias YKDC (3R).',
    durasi: '1 Hari Penuh / Menginap',
    kapasitas: '20 – 100 Orang (Sekolah/Komunitas)',
    harga: 'Rp150.000',
    satuan_harga: '/ orang',
    is_populer: 1,
    label_highlight: 'Best Experience',
    fasilitas: [
      'Pemandu dan fasilitator edukasi',
      'Praktik menanam bibit tanaman',
      'Praktik pemberian pakan domba dengan pendampingan peternak',
      'Praktik pemilahan dan penimbangan sampah',
      'Lembar aktivitas siswa (Eco Worksheet)',
      'Sertifikat peserta',
      'Dokumentasi kegiatan bersama rombongan',
      'Konsumsi atau nasi liwet dari UMKM/KWT lokal',
      'Souvenir produk lokal atau hasil kreativitas daur ulang',
    ],
    image_url: null,
  },
]

export const getPaketWisataPageData = createServerFn({
  method: 'GET',
}).handler(async () => {
  try {
    const db = getDrizzle().$client
    const [whatsappNumber, paketRes] = await Promise.all([
      getWhatsappNumber(),
      db
        .prepare('SELECT * FROM paket_wisata ORDER BY urutan ASC, id ASC')
        .all<PaketWisataRow>(),
    ])

    const mappedPaket: PaketWisataItem[] =
      paketRes.results && paketRes.results.length > 0
        ? paketRes.results.map((row) => {
            let parsedFasilitas: string[] = []
            try {
              const parsed = JSON.parse(row.fasilitas_json)
              if (Array.isArray(parsed)) parsedFasilitas = parsed
            } catch {
              parsedFasilitas = []
            }

            const validColor =
              row.badge_dot_color === 'emerald' ||
              row.badge_dot_color === 'orange'
                ? row.badge_dot_color
                : 'sky'

            return {
              id: row.id,
              slug: row.slug,
              kategori_badge: row.kategori_badge,
              badge_dot_color: validColor,
              sub_lokasi: row.sub_lokasi,
              rating: row.rating || '4.8',
              jumlah_ulasan: row.jumlah_ulasan || '100+ ulasan',
              judul: row.judul,
              deskripsi: row.deskripsi,
              durasi: row.durasi,
              kapasitas: row.kapasitas,
              harga: row.harga,
              satuan_harga: row.satuan_harga || '/ orang',
              is_populer: row.is_populer ?? 0,
              label_highlight: row.label_highlight,
              fasilitas: parsedFasilitas,
              image_url: row.image_url,
            }
          })
        : defaultPaketList

    return {
      whatsappNumber,
      paketList: mappedPaket,
    }
  } catch {
    return {
      whatsappNumber: DEFAULT_WHATSAPP,
      paketList: defaultPaketList,
    }
  }
})
