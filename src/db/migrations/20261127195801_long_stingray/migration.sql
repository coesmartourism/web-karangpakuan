CREATE TABLE `destinasi_galeri` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`destinasi_id` integer DEFAULT 1,
	`tipe` text DEFAULT 'foto' NOT NULL,
	`judul` text NOT NULL,
	`subjudul` text,
	`durasi` text,
	`media_url` text,
	`thumbnail_url` text,
	`urutan` integer DEFAULT 0,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT "destinasi_galeri_tipe_check" CHECK("tipe" in ('foto', 'video'))
);
--> statement-breakpoint
CREATE TABLE `paket_wisata` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`slug` text NOT NULL UNIQUE,
	`kategori_badge` text NOT NULL,
	`badge_dot_color` text DEFAULT 'sky',
	`sub_lokasi` text NOT NULL,
	`rating` text DEFAULT '4.8',
	`jumlah_ulasan` text DEFAULT '120+ ulasan',
	`judul` text NOT NULL,
	`deskripsi` text NOT NULL,
	`durasi` text NOT NULL,
	`kapasitas` text NOT NULL,
	`harga` text NOT NULL,
	`satuan_harga` text DEFAULT '/ orang',
	`is_populer` integer DEFAULT 0,
	`label_highlight` text,
	`fasilitas_json` text NOT NULL,
	`image_url` text,
	`urutan` integer DEFAULT 0,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_destinasi` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`slug` text NOT NULL UNIQUE,
	`judul` text NOT NULL,
	`kategori` text DEFAULT 'Desa Wisata' NOT NULL,
	`badge_lokasi` text DEFAULT 'Basisir Muda Demang',
	`sub_lokasi` text DEFAULT 'Waduk Jatigede, Sumedang',
	`is_unggulan` integer DEFAULT 1,
	`deskripsi` text NOT NULL,
	`image_url` text,
	`lokasi_teks` text DEFAULT 'Desa Karangpakuan, Sumedang',
	`jam_operasional` text DEFAULT '08.00 – 17.00 WIB',
	`harga_tiket` text DEFAULT 'Rp10.000',
	`satuan_tiket` text DEFAULT '/ orang',
	`daya_tarik_utama_json` text,
	`aktivitas_detail_json` text,
	`fasilitas_json` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
INSERT INTO `__new_destinasi`(`id`, `slug`, `judul`, `kategori`, `deskripsi`, `image_url`, `is_unggulan`, `harga_tiket`, `daya_tarik_utama_json`, `created_at`) SELECT `id`, `slug`, `judul`, `kategori`, `deskripsi`, `image_url`, `is_unggulan`, COALESCE(`harga`, 'Rp10.000'), CASE WHEN `tags` IS NULL OR trim(`tags`) = '' THEN NULL ELSE '["' || replace(replace(`tags`, ', ', ','), ',', '","') || '"]' END, `created_at` FROM `destinasi`;--> statement-breakpoint
DROP TABLE `destinasi`;--> statement-breakpoint
ALTER TABLE `__new_destinasi` RENAME TO `destinasi`;--> statement-breakpoint
PRAGMA foreign_keys=ON;