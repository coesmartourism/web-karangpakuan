import { sql } from 'drizzle-orm'
import { check, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Skema ini cerminan dari `schema.sql` di root repo. Kalau `schema.sql` berubah,
// ubah file ini juga agar keduanya tetap sinkron. Nama kolom SQL sengaja tetap
// bahasa Indonesia karena query mentah di `src/routes/` memakainya; properti di
// sisi TypeScript memakai bahasa Inggris.

// 1. Profil & Pengaturan Umum Desa
export const villageProfile = sqliteTable('profil_desa', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('judul').notNull(),
  description: text('deskripsi').notNull(),
  imageUrl: text('image_url'),
  shortProfileImage: text('image_profil_singkat'),
  historyImage: text('image_sejarah'),
  pokdarwisImage: text('image_pokdarwis'),
  whatsapp1: text('whatsapp_1'),
  whatsapp2: text('whatsapp_2'),
  instagramHandle: text('instagram_handle'),
  tiktokHandle: text('tiktok_handle'),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
})

// 2. Destinasi
export const destination = sqliteTable('destinasi', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('judul').notNull(),
  // Badge kategori di homepage, misal: "Wisata Alam"
  category: text('kategori').notNull().default('Desa Wisata'),
  badgeLocation: text('badge_lokasi').default('Basisir Muda Demang'),
  subLocation: text('sub_lokasi').default('Waduk Jatigede, Sumedang'),
  // 1 = tampil di kartu Destinasi Unggulan homepage
  isFeatured: integer('is_unggulan').default(1),
  description: text('deskripsi').notNull(),
  imageUrl: text('image_url'),
  locationText: text('lokasi_teks').default('Desa Karangpakuan, Sumedang'),
  operatingHours: text('jam_operasional').default('08.00 – 17.00 WIB'),
  ticketPrice: text('harga_tiket').default('Rp10.000'),
  ticketUnit: text('satuan_tiket').default('/ orang'),
  // JSON array string: ["Wisata Alam", "Camping Ground", ...]
  highlightsJson: text('daya_tarik_utama_json'),
  // JSON array object: [{ icon, judul, deskripsi, warna }]
  activitiesJson: text('aktivitas_detail_json'),
  // JSON array object: [{ icon, nama, is_more }]
  facilitiesJson: text('fasilitas_json'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
})

// 2a. Galeri foto & video destinasi (dipakai /destinasi dan /galeri)
export const destinationGallery = sqliteTable(
  'destinasi_galeri',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    destinationId: integer('destinasi_id').default(1),
    type: text('tipe', { enum: ['foto', 'video'] }).notNull().default('foto'),
    title: text('judul').notNull(),
    subtitle: text('subjudul'),
    // Khusus video, misal: "02:15"
    duration: text('durasi'),
    mediaUrl: text('media_url'),
    thumbnailUrl: text('thumbnail_url'),
    sortOrder: integer('urutan').default(0),
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    check(
      'destinasi_galeri_tipe_check',
      sql`${table.type} in ('foto', 'video')`,
    ),
  ],
)

// 2b. Paket Wisata
export const tourPackage = sqliteTable('paket_wisata', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  categoryBadge: text('kategori_badge').notNull(),
  badgeDotColor: text('badge_dot_color').default('sky'),
  subLocation: text('sub_lokasi').notNull(),
  rating: text('rating').default('4.8'),
  reviewCount: text('jumlah_ulasan').default('120+ ulasan'),
  title: text('judul').notNull(),
  description: text('deskripsi').notNull(),
  duration: text('durasi').notNull(),
  capacity: text('kapasitas').notNull(),
  price: text('harga').notNull(),
  priceUnit: text('satuan_harga').default('/ orang'),
  isPopular: integer('is_populer').default(0),
  highlightLabel: text('label_highlight'),
  // JSON array string: ["Pemandu lokal", "Tiket masuk", ...]
  facilitiesJson: text('fasilitas_json').notNull(),
  imageUrl: text('image_url'),
  sortOrder: integer('urutan').default(0),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
})

// 3. Produk Lokal UMKM
export const localProduct = sqliteTable('produk_lokal', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productName: text('nama_produk').notNull(),
  // misal: "OLAHAN PANGAN"
  badge: text('badge').notNull(),
  badgeColor: text('badge_color').default('bg-amber-600 text-white'),
  // misal: "PRODUK UMKM DESA"
  category: text('kategori').notNull(),
  description: text('deskripsi').notNull(),
  price: text('harga'),
  imageUrl: text('image_url'),
  isFeatured: integer('is_unggulan').default(1),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
})

// 4. Berita & Agenda Terbaru
export const newsArticle = sqliteTable('berita', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('judul').notNull(),
  // misal: "AGENDA DESA", "FESTIVAL", "EDUKASI"
  category: text('kategori').notNull(),
  // misal: "10 NOV 2026"
  displayDate: text('tanggal_tampil').notNull(),
  summary: text('ringkasan').notNull(),
  content: text('konten').notNull(),
  imageUrl: text('image_url'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
})

// 5. Galeri Foto
export const galleryItem = sqliteTable('galeri', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('judul').notNull(),
  category: text('kategori'),
  imageUrl: text('image_url').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
})

// 6. Feed Sosial Media (Instagram & TikTok)
export const socialFeed = sqliteTable(
  'social_feeds',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    platform: text('platform', { enum: ['instagram', 'tiktok'] }).notNull(),
    postUrl: text('post_url').notNull(),
    thumbnailUrl: text('thumbnail_url'),
    captionOrTitle: text('caption_or_title'),
    // khusus TikTok, misal: "12,4 rb"
    viewsCount: text('views_count'),
    isCarousel: integer('is_carousel').default(1),
    sortOrder: integer('urutan').default(0),
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    check(
      'social_feeds_platform_check',
      sql`${table.platform} in ('instagram', 'tiktok')`,
    ),
  ],
)

// 7. Visi Desa (1 baris aktif untuk periode berjalan)
export const villageVision = sqliteTable('visi_desa', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  period: text('periode').notNull(),
  visionTitle: text('judul_visi').notNull(),
  quote: text('kutipan').notNull(),
  // JSON array berisi [{ huruf, judul, deskripsi }]
  pillarsJson: text('pilar_json').notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
})

// 8. Misi Desa (banyak baris, bisa di-CRUD & diurutkan)
export const villageMission = sqliteTable('misi_desa', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sortOrder: integer('nomor_urut').notNull().default(1),
  title: text('judul').notNull(),
  description: text('deskripsi').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
})

export type VillageProfile = typeof villageProfile.$inferSelect
export type Destination = typeof destination.$inferSelect
export type DestinationGallery = typeof destinationGallery.$inferSelect
export type TourPackage = typeof tourPackage.$inferSelect
export type LocalProduct = typeof localProduct.$inferSelect
export type NewsArticle = typeof newsArticle.$inferSelect
export type GalleryItem = typeof galleryItem.$inferSelect
export type SocialFeed = typeof socialFeed.$inferSelect
export type VillageVision = typeof villageVision.$inferSelect
export type VillageMission = typeof villageMission.$inferSelect
