CREATE TABLE `destinasi` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`slug` text NOT NULL UNIQUE,
	`judul` text NOT NULL,
	`kategori` text NOT NULL,
	`deskripsi` text NOT NULL,
	`tags` text,
	`harga` text,
	`image_url` text,
	`is_unggulan` integer DEFAULT 0,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `galeri` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`judul` text NOT NULL,
	`kategori` text,
	`image_url` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `produk_lokal` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`nama_produk` text NOT NULL,
	`badge` text NOT NULL,
	`badge_color` text DEFAULT 'bg-amber-600 text-white',
	`kategori` text NOT NULL,
	`deskripsi` text NOT NULL,
	`harga` text,
	`image_url` text,
	`is_unggulan` integer DEFAULT 1,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `berita` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`slug` text NOT NULL UNIQUE,
	`judul` text NOT NULL,
	`kategori` text NOT NULL,
	`tanggal_tampil` text NOT NULL,
	`ringkasan` text NOT NULL,
	`konten` text NOT NULL,
	`image_url` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `social_feeds` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`platform` text NOT NULL,
	`post_url` text NOT NULL,
	`thumbnail_url` text,
	`caption_or_title` text,
	`views_count` text,
	`is_carousel` integer DEFAULT 1,
	`urutan` integer DEFAULT 0,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT "social_feeds_platform_check" CHECK("platform" in ('instagram', 'tiktok'))
);
--> statement-breakpoint
CREATE TABLE `misi_desa` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`nomor_urut` integer DEFAULT 1 NOT NULL,
	`judul` text NOT NULL,
	`deskripsi` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `profil_desa` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`judul` text NOT NULL,
	`deskripsi` text NOT NULL,
	`image_url` text,
	`image_profil_singkat` text,
	`image_sejarah` text,
	`image_pokdarwis` text,
	`whatsapp_1` text,
	`whatsapp_2` text,
	`instagram_handle` text,
	`tiktok_handle` text,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `visi_desa` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`periode` text NOT NULL,
	`judul_visi` text NOT NULL,
	`kutipan` text NOT NULL,
	`pilar_json` text NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
