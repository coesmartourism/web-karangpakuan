// Seed data dummy untuk D1 lokal.
//
// Drizzle tidak bisa memakai binding `DB` di luar runtime Worker, jadi script ini
// memakai Drizzle hanya untuk membangun statement yang type-safe terhadap
// `src/db/schema.ts`. Statement ditangkap lewat executor `sqlite-proxy` kosong,
// diubah menjadi SQL dengan parameter inline, lalu diterapkan oleh
// `wrangler d1 execute --local`. Jalankan dengan `npm run db:seed`.
//
// Script ini selalu menargetkan database lokal dan menghapus isi tabel yang
// di-seed sebelum insert, jadi aman dijalankan berulang kali.

import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { drizzle } from 'drizzle-orm/sqlite-proxy'
import { destination, destinationGallery, villageProfile } from '@/db/schema'

const photo = (label: string) =>
  `https://placehold.co/1200x800/e2e8f0/0f3456.png?text=${encodeURIComponent(label)}`

const videoThumbnail = (label: string) =>
  `https://placehold.co/1280x720/0f3456/ffffff.png?text=${encodeURIComponent(label)}`

interface AktivitasItem {
  icon: 'alam' | 'outdoor' | 'edukasi' | 'komunitas'
  judul: string
  deskripsi: string
}

interface FasilitasItem {
  icon: 'parkir' | 'toilet' | 'gazebo' | 'kuliner' | 'musholla' | 'lainnya'
  nama: string
  isMore?: boolean
}

const bmdAktivitas: AktivitasItem[] = [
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
]

const bmdFasilitas: FasilitasItem[] = [
  { icon: 'parkir', nama: 'Area Parkir' },
  { icon: 'toilet', nama: 'Toilet Bersih' },
  { icon: 'gazebo', nama: 'Gazebo Santai' },
  { icon: 'kuliner', nama: 'Warung Kuliner' },
  { icon: 'musholla', nama: 'Musholla' },
  { icon: 'lainnya', nama: 'Fasilitas Lainnya', isMore: true },
]

const tugaranAktivitas: AktivitasItem[] = [
  {
    icon: 'alam',
    judul: 'Panorama Waduk',
    deskripsi:
      'Hamparan pasir dan perbukitan dengan latar Waduk Jatigede yang luas.',
  },
  {
    icon: 'outdoor',
    judul: 'Piknik & Bersantai',
    deskripsi:
      'Area terbuka untuk piknik keluarga sambil menikmati angin sore danau.',
  },
  {
    icon: 'komunitas',
    judul: 'Spot Komunitas',
    deskripsi:
      'Titik favorit untuk sesi foto, sunrise hunting, dan kegiatan komunitas.',
  },
]

const tugaranFasilitas: FasilitasItem[] = [
  { icon: 'parkir', nama: 'Area Parkir' },
  { icon: 'toilet', nama: 'Toilet Sederhana' },
  { icon: 'gazebo', nama: 'Saung Piknik' },
  { icon: 'kuliner', nama: 'Warung Warga' },
]

const cipakuAktivitas: AktivitasItem[] = [
  {
    icon: 'edukasi',
    judul: 'Edukasi Sejarah',
    deskripsi:
      'Mengenal asal-usul Desa Karangpakuan dan nilai kearifan lokal Cipaku.',
  },
  {
    icon: 'alam',
    judul: 'Ziarah Budaya',
    deskripsi:
      'Napak tilas situs leluhur bersama pemandu lokal terverifikasi.',
  },
  {
    icon: 'komunitas',
    judul: 'Tradisi Lokal',
    deskripsi:
      'Menyaksikan tradisi dan kesenian Sunda yang masih dijaga masyarakat.',
  },
]

const cipakuFasilitas: FasilitasItem[] = [
  { icon: 'parkir', nama: 'Area Parkir' },
  { icon: 'toilet', nama: 'Toilet' },
  { icon: 'musholla', nama: 'Musholla' },
  { icon: 'gazebo', nama: 'Pendopo' },
]

const profilRows: (typeof villageProfile.$inferInsert)[] = [
  {
    id: 1,
    title: 'Profil Karang Pakuan',
    description:
      'Desa Wisata Karangpakuan yang terletak di Kecamatan Darmaraja, Kabupaten Sumedang, merupakan destinasi wisata berbasis alam, budaya, edukasi, dan pemberdayaan masyarakat di kawasan Waduk Jatigede. Memiliki daya tarik seperti Basisir Muda Demang, Pasir Tugaran, Wisata Ziarah Kabuyutan Astana Gede Cipaku, Kampung Tohaga, Bank Sampah, dan WISDOM, desa ini juga menawarkan produk UMKM lokal. Melalui kolaborasi pemerintah desa, BUMDes, Pokdarwis, UMKM, dan masyarakat, Karangpakuan terus mengembangkan pariwisata berkelanjutan sekaligus memperkuat ekonomi lokal.',
    imageUrl: photo('Panorama Desa Karangpakuan'),
    shortProfileImage: photo('Profil Singkat Desa'),
    historyImage: photo('Sejarah Desa Karangpakuan'),
    pokdarwisImage: photo('Pokdarwis Karangpakuan'),
    whatsapp1: '6281318375641',
    whatsapp2: '6285720198877',
    instagramHandle: '@basisirmudademang',
    tiktokHandle: '@basisirmudademang',
  },
]

const destinasiRows: (typeof destination.$inferInsert)[] = [
  {
    id: 1,
    slug: 'bmd-basisir-muda-demang',
    title: 'BMD – Basisir Muda Demang',
    category: 'DESA WISATA',
    badgeLocation: 'Basisir Muda Demang',
    subLocation: 'Waduk Jatigede, Sumedang',
    isFeatured: 1,
    description:
      'BMD (Basisir Muda Demang) merupakan destinasi wisata alam yang terletak di pesisir Waduk Jatigede, Desa Karangpakuan, Kecamatan Darmaraja, Kabupaten Sumedang. Mengusung konsep wisata alam, rekreasi, dan kebersamaan, BMD menawarkan panorama waduk dengan berbagai aktivitas seperti camping, wisata kuliner, memancing, wisata perahu, serta kegiatan pertemuan dan gathering.',
    imageUrl: photo('Basisir Muda Demang'),
    locationText: 'Desa Karangpakuan, Sumedang',
    operatingHours: '08.00 – 17.00 WIB',
    ticketPrice: 'Rp10.000',
    ticketUnit: '/ orang',
    highlightsJson: JSON.stringify([
      'Wisata Alam',
      'Camping Ground',
      'Aula Pertemuan',
      'Wisata Kuliner',
      'Wisata Memancing',
      'Perahu Wisata',
    ]),
    activitiesJson: JSON.stringify(bmdAktivitas),
    facilitiesJson: JSON.stringify(bmdFasilitas),
  },
  {
    id: 2,
    slug: 'pasir-tugaran',
    title: 'Pasir Tugaran',
    category: 'Wisata Alam',
    badgeLocation: 'Pasir Tugaran',
    subLocation: 'Waduk Jatigede, Sumedang',
    isFeatured: 0,
    description:
      'Pasir Tugaran adalah hamparan pasir dan perbukitan di tepi Waduk Jatigede yang populer untuk menikmati matahari terbit, piknik keluarga, dan sesi foto. Lokasinya masih di wilayah Desa Karangpakuan, Kecamatan Darmaraja, sekitar sepuluh menit perjalanan dari BMD.',
    imageUrl: photo('Pasir Tugaran'),
    locationText: 'Desa Karangpakuan, Sumedang',
    operatingHours: '06.00 – 18.00 WIB',
    ticketPrice: 'Rp5.000',
    ticketUnit: '/ orang',
    highlightsJson: JSON.stringify([
      'Panorama Waduk',
      'Spot Sunrise',
      'Area Piknik',
      'Fotografi Alam',
    ]),
    activitiesJson: JSON.stringify(tugaranAktivitas),
    facilitiesJson: JSON.stringify(tugaranFasilitas),
  },
  {
    id: 3,
    slug: 'astana-gede-cipaku',
    title: 'Wisata Ziarah Astana Gede Cipaku',
    category: 'Wisata Budaya',
    badgeLocation: 'Cipaku',
    subLocation: 'Darmaraja, Sumedang',
    isFeatured: 0,
    description:
      'Kabuyutan Astana Gede Cipaku merupakan situs ziarah dan sejarah di Cipaku, Darmaraja. Pengunjung dapat menelusuri jejak leluhur, mengenal asal-usul Desa Karangpakuan, dan memahami nilai kearifan lokal yang masih dijaga masyarakat hingga kini.',
    imageUrl: photo('Astana Gede Cipaku'),
    locationText: 'Cipaku, Darmaraja, Sumedang',
    operatingHours: '08.00 – 16.00 WIB',
    ticketPrice: 'Gratis',
    ticketUnit: '/ orang',
    highlightsJson: JSON.stringify([
      'Ziarah Budaya',
      'Situs Sejarah',
      'Kearifan Lokal',
      'Edukasi Sejarah',
    ]),
    activitiesJson: JSON.stringify(cipakuAktivitas),
    facilitiesJson: JSON.stringify(cipakuFasilitas),
  },
]

const galeriRows: (typeof destinationGallery.$inferInsert)[] = [
  {
    id: 1,
    destinationId: 1,
    type: 'foto',
    title: 'Danau & Tepi Air BMD',
    subtitle: 'Pemandangan asri waduk & bukit',
    mediaUrl: photo('Danau BMD'),
    thumbnailUrl: photo('Danau BMD'),
    sortOrder: 1,
  },
  {
    id: 2,
    destinationId: 1,
    type: 'foto',
    title: 'Gazebo Santai & Istirahat',
    subtitle: 'Tempat berkumpul teduh tepi alam',
    mediaUrl: photo('Gazebo BMD'),
    thumbnailUrl: photo('Gazebo BMD'),
    sortOrder: 2,
  },
  {
    id: 3,
    destinationId: 1,
    type: 'foto',
    title: 'Area Camping Ground',
    subtitle: 'Sensasi bermalam di alam terbuka',
    mediaUrl: photo('Camping Ground BMD'),
    thumbnailUrl: photo('Camping Ground BMD'),
    sortOrder: 3,
  },
  {
    id: 4,
    destinationId: 1,
    type: 'foto',
    title: 'Dermaga Perahu Wisata',
    subtitle: 'Susur waduk bersama warga',
    mediaUrl: photo('Dermaga Perahu'),
    thumbnailUrl: photo('Dermaga Perahu'),
    sortOrder: 4,
  },
  {
    id: 5,
    destinationId: 1,
    type: 'foto',
    title: 'Warung Kuliner UMKM',
    subtitle: 'Olahan khas desa di tepi waduk',
    mediaUrl: photo('Kuliner UMKM'),
    thumbnailUrl: photo('Kuliner UMKM'),
    sortOrder: 5,
  },
  {
    id: 6,
    destinationId: 1,
    type: 'foto',
    title: 'Aula Pertemuan & Gathering',
    subtitle: 'Ruang kegiatan rombongan',
    mediaUrl: photo('Aula Pertemuan'),
    thumbnailUrl: photo('Aula Pertemuan'),
    sortOrder: 6,
  },
  {
    id: 7,
    destinationId: 2,
    type: 'foto',
    title: 'Perbukitan Pasir Tugaran',
    subtitle: 'Spot sunrise di tepi waduk',
    mediaUrl: photo('Pasir Tugaran'),
    thumbnailUrl: photo('Pasir Tugaran'),
    sortOrder: 7,
  },
  {
    id: 8,
    destinationId: 3,
    type: 'foto',
    title: 'Situs Astana Gede Cipaku',
    subtitle: 'Napak tilas sejarah desa',
    mediaUrl: photo('Astana Gede Cipaku'),
    thumbnailUrl: photo('Astana Gede Cipaku'),
    sortOrder: 8,
  },
  {
    id: 9,
    destinationId: 1,
    type: 'video',
    title: 'Video Jelajah BMD',
    subtitle: 'Dokumentasi pesona Basisir Muda Demang',
    duration: '02:15',
    mediaUrl: null,
    thumbnailUrl: videoThumbnail('Jelajah BMD'),
    sortOrder: 9,
  },
  {
    id: 10,
    destinationId: 1,
    type: 'video',
    title: 'Video Paket Karangpakuan Bites',
    subtitle: 'Kuliner dan UMKM lokal dalam satu kunjungan',
    duration: '01:38',
    mediaUrl: null,
    thumbnailUrl: videoThumbnail('Karangpakuan Bites'),
    sortOrder: 10,
  },
  {
    id: 11,
    destinationId: 3,
    type: 'video',
    title: 'Video Ziarah Budaya Cipaku',
    subtitle: 'Mengenal sejarah dan kearifan lokal',
    duration: '03:02',
    mediaUrl: null,
    thumbnailUrl: videoThumbnail('Ziarah Cipaku'),
    sortOrder: 11,
  },
]

const statements: string[] = []

const db = drizzle({
  get: async () => undefined,
  all: async () => [],
  run: async (sql: string, params: unknown[]) => {
    statements.push(inlineParams(sql, params))
  },
})

function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : 'NULL'
  }
  if (typeof value === 'boolean') return value ? '1' : '0'
  if (value instanceof Uint8Array) {
    return `X'${Buffer.from(value).toString('hex')}'`
  }
  return `'${String(value).replace(/'/g, "''")}'`
}

// Ganti placeholder `?` dengan literal, tanpa mengganggu `?` yang ada di dalam
// string atau identifier SQL.
function inlineParams(sql: string, params: readonly unknown[]): string {
  let result = ''
  let paramIndex = 0
  let quote: "'" | '"' | '`' | null = null

  for (let index = 0; index < sql.length; index += 1) {
    const char = sql[index]

    if (quote) {
      result += char
      if (char === quote) {
        if (sql[index + 1] === quote) {
          result += sql[index + 1]
          index += 1
        } else {
          quote = null
        }
      }
      continue
    }

    if (char === "'" || char === '"' || char === '`') {
      quote = char
      result += char
      continue
    }

    if (char === '?') {
      if (paramIndex >= params.length) {
        throw new Error(`Parameter habis sebelum placeholder selesai: ${sql}`)
      }
      result += sqlLiteral(params[paramIndex])
      paramIndex += 1
      continue
    }

    result += char
  }

  if (paramIndex !== params.length) {
    throw new Error(
      `Jumlah placeholder (${paramIndex}) tidak sama dengan jumlah parameter (${params.length}): ${sql}`,
    )
  }

  return result
}

async function main() {
  // Hapus isi tabel yang di-seed supaya script idempoten. Anak dulu, induk belakangan.
  await db.delete(destinationGallery)
  await db.delete(destination)
  await db.delete(villageProfile)

  await db.insert(villageProfile).values(profilRows)
  await db.insert(destination).values(destinasiRows)
  await db.insert(destinationGallery).values(galeriRows)

  if (statements.length === 0) {
    throw new Error('Tidak ada statement yang dihasilkan')
  }

  const seedFile = '.wrangler/seed.sql'
  mkdirSync('.wrangler', { recursive: true })
  writeFileSync(seedFile, `${statements.join(';\n')};\n`)

  const wrangler = spawnSync(
    'npx',
    ['wrangler', 'd1', 'execute', 'db-karangpakuan', '--local', '--file', seedFile],
    { stdio: 'inherit' },
  )

  if (wrangler.error) throw wrangler.error
  if (wrangler.status !== 0) {
    throw new Error(`wrangler d1 execute gagal (exit code ${wrangler.status})`)
  }
}

try {
  await main()
  console.log(
    `Seed selesai: ${statements.length} statement diterapkan ke D1 lokal.`,
  )
} catch (error) {
  console.error(error)
  process.exit(1)
}
