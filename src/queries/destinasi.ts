import { createServerFn } from '@tanstack/react-start'
import { getDrizzle } from '@/lib/bindings'
import { DEFAULT_WHATSAPP, getWhatsappNumber } from '@/queries/shared'

export interface AktivitasDetailItem {
  icon: 'alam' | 'outdoor' | 'edukasi' | 'komunitas'
  judul: string
  deskripsi: string
}

export interface FasilitasItem {
  icon: 'parkir' | 'toilet' | 'gazebo' | 'kuliner' | 'musholla' | 'lainnya'
  nama: string
  isMore?: boolean
}

export interface GaleriItem {
  id: number
  tipe: 'foto' | 'video'
  judul: string
  subjudul: string
  durasi?: string | null
  media_url?: string | null
  thumbnail_url?: string | null
}

interface DestinasiDetailData {
  id: number
  slug: string
  judul: string
  badge_lokasi: string
  sub_lokasi: string
  is_unggulan: number
  deskripsi: string
  image_url: string | null
  lokasi_teks: string
  jam_operasional: string
  harga_tiket: string
  satuan_tiket: string
  dayaTarikUtama: string[]
  aktivitasDetail: AktivitasDetailItem[]
  fasilitas: FasilitasItem[]
}

interface DestinasiRow {
  id: number
  slug: string
  judul: string
  badge_lokasi: string | null
  sub_lokasi: string | null
  is_unggulan: number
  deskripsi: string
  image_url: string | null
  lokasi_teks: string | null
  jam_operasional: string | null
  harga_tiket: string | null
  satuan_tiket: string | null
  daya_tarik_utama_json: string | null
  aktivitas_detail_json: string | null
  fasilitas_json: string | null
}

// Data Default (Fallback jika D1 belum diisi Admin)
const defaultDestinasi: DestinasiDetailData = {
  id: 1,
  slug: 'bmd-basisir-muda-demang',
  judul: 'BMD – Basisir Muda Demang',
  badge_lokasi: 'Basisir Muda Demang',
  sub_lokasi: 'Waduk Jatigede, Sumedang',
  is_unggulan: 1,
  deskripsi:
    'BMD (Basisir Muda Demang) merupakan destinasi wisata alam yang terletak di pesisir Waduk Jatigede, Desa Karangpakuan, Kecamatan Darmaraja, Kabupaten Sumedang. Mengusung konsep wisata alam, rekreasi, dan kebersamaan, BMD menawarkan panorama waduk dengan berbagai aktivitas seperti camping, wisata kuliner, memancing, wisata perahu, serta kegiatan pertemuan dan gathering.',
  image_url: null,
  lokasi_teks: 'Desa Karangpakuan, Sumedang',
  jam_operasional: '08.00 – 17.00 WIB',
  harga_tiket: 'Rp10.000',
  satuan_tiket: '/ orang',
  dayaTarikUtama: [
    'Wisata Alam',
    'Camping Ground',
    'Aula Pertemuan',
    'Wisata Kuliner',
    'Wisata Memancing',
    'Perahu Wisata',
  ],
  aktivitasDetail: [
    {
      icon: 'alam',
      judul: 'Wisata Alam',
      deskripsi:
        'Menikmati panorama alam, pemandangan danau, dan suasana pedesaan yang asri.',
    },
    {
      icon: 'outdoor',
      judul: 'Aktivitas Outdoor',
      deskripsi:
        'Trekking, jelajah area perbukitan terbuka, atau beragam aktivitas kelompok.',
    },
    {
      icon: 'edukasi',
      judul: 'Wisata Edukasi',
      deskripsi:
        'Belajar konservasi alam, lingkungan ekowisata, dan kekayaan kearifan lokal.',
    },
    {
      icon: 'komunitas',
      judul: 'Kegiatan Komunitas',
      deskripsi:
        'Ruang berkumpul masyarakat, pentas budaya, dan perhelatan event desa.',
    },
  ],
  fasilitas: [
    { icon: 'parkir', nama: 'Area Parkir' },
    { icon: 'toilet', nama: 'Toilet Bersih' },
    { icon: 'gazebo', nama: 'Gazebo Santai' },
    { icon: 'kuliner', nama: 'Warung Kuliner' },
    { icon: 'musholla', nama: 'Musholla' },
    { icon: 'lainnya', nama: 'Fasilitas Lainnya', isMore: true },
  ],
}

const defaultGaleriList: GaleriItem[] = [
  {
    id: 1,
    tipe: 'foto',
    judul: 'Danau & Tepi Air BMD',
    subjudul: 'Pemandangan asri waduk & bukit',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 2,
    tipe: 'foto',
    judul: 'Gazebo Santai & Istirahat',
    subjudul: 'Tempat berkumpul teduh tepi alam',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 3,
    tipe: 'foto',
    judul: 'Area Camping Ground',
    subjudul: 'Sensasi bermalam di alam terbuka',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 4,
    tipe: 'video',
    judul: 'Video Jelajah BMD',
    subjudul: '02:15 • Dokumentasi Pesona Wisata',
    durasi: '02:15',
    media_url: null,
    thumbnail_url: null,
  },
]

export const getDestinasiPageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const db = getDrizzle().$client

      const [whatsappNumber, destinasiRow, galeriRes, countRow] =
        await Promise.all([
          getWhatsappNumber(),
          db
            .prepare(
              'SELECT * FROM destinasi ORDER BY is_unggulan DESC, id ASC LIMIT 1',
            )
            .first<DestinasiRow>(),
          db
            .prepare(
              'SELECT id, tipe, judul, subjudul, durasi, media_url, thumbnail_url FROM destinasi_galeri ORDER BY urutan ASC, id DESC LIMIT 4',
            )
            .all<GaleriItem>(),
          db
            .prepare('SELECT COUNT(*) as total FROM destinasi_galeri')
            .first<{ total: number }>(),
        ])

      let destinasi = defaultDestinasi
      if (destinasiRow) {
        let parsedTags = defaultDestinasi.dayaTarikUtama
        let parsedAktivitas = defaultDestinasi.aktivitasDetail
        let parsedFasilitas = defaultDestinasi.fasilitas

        try {
          if (destinasiRow.daya_tarik_utama_json) {
            const arr = JSON.parse(destinasiRow.daya_tarik_utama_json)
            if (Array.isArray(arr) && arr.length > 0) parsedTags = arr
          }
        } catch {
          // Gunakan default
        }

        try {
          if (destinasiRow.aktivitas_detail_json) {
            const arr = JSON.parse(destinasiRow.aktivitas_detail_json)
            if (Array.isArray(arr) && arr.length > 0) parsedAktivitas = arr
          }
        } catch {
          // Gunakan default
        }

        try {
          if (destinasiRow.fasilitas_json) {
            const arr = JSON.parse(destinasiRow.fasilitas_json)
            if (Array.isArray(arr) && arr.length > 0) parsedFasilitas = arr
          }
        } catch {
          // Gunakan default
        }

        destinasi = {
          id: destinasiRow.id,
          slug: destinasiRow.slug,
          judul: destinasiRow.judul,
          badge_lokasi: destinasiRow.badge_lokasi || 'Basisir Muda Demang',
          sub_lokasi: destinasiRow.sub_lokasi || 'Waduk Jatigede, Sumedang',
          is_unggulan: destinasiRow.is_unggulan ?? 1,
          deskripsi: destinasiRow.deskripsi,
          image_url: destinasiRow.image_url,
          lokasi_teks:
            destinasiRow.lokasi_teks || 'Desa Karangpakuan, Sumedang',
          jam_operasional: destinasiRow.jam_operasional || '08.00 – 17.00 WIB',
          harga_tiket: destinasiRow.harga_tiket || 'Rp10.000',
          satuan_tiket: destinasiRow.satuan_tiket || '/ orang',
          dayaTarikUtama: parsedTags,
          aktivitasDetail: parsedAktivitas,
          fasilitas: parsedFasilitas,
        }
      }

      const hasDbGaleri =
        galeriRes.results &&
        galeriRes.results.length > 0 &&
        (countRow?.total ?? 0) > 0

      return {
        whatsappNumber,
        destinasi,
        galeriPreview: hasDbGaleri ? galeriRes.results : defaultGaleriList,
        totalGaleriCount: hasDbGaleri ? (countRow?.total ?? 0) : 12,
      }
    } catch {
      return {
        whatsappNumber: DEFAULT_WHATSAPP,
        destinasi: defaultDestinasi,
        galeriPreview: defaultGaleriList,
        totalGaleriCount: 12,
      }
    }
  },
)
