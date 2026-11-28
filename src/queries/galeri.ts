import { createServerFn } from '@tanstack/react-start'
import { getDrizzle } from '@/lib/bindings'
import { DEFAULT_WHATSAPP, getWhatsappNumber } from '@/queries/shared'

export interface GaleriMediaItem {
  id: number
  tipe: 'foto' | 'video'
  judul: string
  subjudul: string // Untuk foto: nama lokasi; untuk video: deskripsi singkat
  durasi?: string | null
  media_url?: string | null
  thumbnail_url?: string | null
}

// Data Default Foto (Fallback jika D1 belum diisi Admin)
const defaultFotoList: GaleriMediaItem[] = [
  {
    id: 1,
    tipe: 'foto',
    judul: 'Danau Tenang Pegunungan',
    subjudul: 'Telaga Biru Pakuan',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 2,
    tipe: 'foto',
    judul: 'Gazebo Pendopo Tradisional',
    subjudul: 'Kawasan Rest Area Desa',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 3,
    tipe: 'foto',
    judul: 'Area Perkemahan Bukit',
    subjudul: 'Puncak Bukit Karang',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 4,
    tipe: 'foto',
    judul: 'Sawah Terasering Subur',
    subjudul: 'Lembah Hijau Wetan',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 5,
    tipe: 'foto',
    judul: 'Trekking Jalur Rimba',
    subjudul: 'Rute BMD Demang',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 6,
    tipe: 'foto',
    judul: 'Kebun Herbal & Teh Desa',
    subjudul: 'Agro Edukasi Pakuan',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 7,
    tipe: 'foto',
    judul: 'Homestay Rumah Panggung',
    subjudul: 'Dusun Kasepuhan',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 8,
    tipe: 'foto',
    judul: 'Panorama Sore Karang Pakuan',
    subjudul: 'Jalur Utama Desa',
    media_url: null,
    thumbnail_url: null,
  },
]

// Data Default Video (Fallback jika D1 belum diisi Admin)
const defaultVideoList: GaleriMediaItem[] = [
  {
    id: 101,
    tipe: 'video',
    judul: 'Jelajah BMD – Basisir Muda Demang',
    subjudul:
      'Eksplorasi panorama bukit berkabut dan keindahan pesona alam Basisir Muda Demang.',
    durasi: '03:24',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 102,
    tipe: 'video',
    judul: 'Kegiatan Edukasi Lingkungan',
    subjudul:
      'Program pelestarian hutan lindung dan penanaman bibit pohon bersama pemuda desa.',
    durasi: '02:17',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 103,
    tipe: 'video',
    judul: 'Profil Singkat Desa Wisata Karang Pakuan',
    subjudul:
      'Sekilas pesona desa, kehangatan budaya warga, dan keindahan bentang alam asri.',
    durasi: '01:56',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 104,
    tipe: 'video',
    judul: 'Upacara Adat Seren Taun & Kesenian Lokal',
    subjudul:
      'Dokumentasi kehangatan tradisi syukur panen raya dan pentas seni gamelan warga Karang Pakuan.',
    durasi: '04:12',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 105,
    tipe: 'video',
    judul: 'Cita Rasa Kuliner Tradisional & Kopi Lereng',
    subjudul:
      'Proses pengolahan biji kopi lokal dan ragam santapan khas pedesaan warisan leluhur.',
    durasi: '02:45',
    media_url: null,
    thumbnail_url: null,
  },
  {
    id: 106,
    tipe: 'video',
    judul: 'Menyusuri Arung Jeram & Curug Karang',
    subjudul:
      'Keseruan petualangan wisata susur sungai berbatu dan segarnya air terjun alami pegunungan.',
    durasi: '03:50',
    media_url: null,
    thumbnail_url: null,
  },
]

export const getGaleriPageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const db = getDrizzle().$client

      const [whatsappNumber, galeriRes] = await Promise.all([
        getWhatsappNumber(),
        db
          .prepare(
            'SELECT id, tipe, judul, subjudul, durasi, media_url, thumbnail_url FROM destinasi_galeri ORDER BY urutan ASC, id DESC',
          )
          .all<GaleriMediaItem>(),
      ])

      const allItems = galeriRes.results ?? []
      const dbFotos = allItems.filter((item) => item.tipe === 'foto')
      const dbVideos = allItems.filter((item) => item.tipe === 'video')

      return {
        whatsappNumber,
        fotoList: dbFotos.length > 0 ? dbFotos : defaultFotoList,
        videoList: dbVideos.length > 0 ? dbVideos : defaultVideoList,
      }
    } catch {
      return {
        whatsappNumber: DEFAULT_WHATSAPP,
        fotoList: defaultFotoList,
        videoList: defaultVideoList,
      }
    }
  },
)
