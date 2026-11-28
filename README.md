# Desa Wisata Karangpakuan

Situs resmi Desa Wisata Karangpakuan, Kecamatan Darmaraja, Kabupaten Sumedang.
Memuat profil desa, destinasi unggulan, paket wisata, galeri, produk UMKM, berita,
dan kanal kontak WhatsApp.

## Stack

| Bagian     | Teknologi                                              |
| ---------- | ------------------------------------------------------ |
| Framework  | TanStack Start + React 19 (file-based routing)         |
| Runtime    | Cloudflare Workers                                     |
| Database   | Cloudflare D1 + Drizzle ORM                            |
| Media      | Cloudflare R2                                          |
| Styling    | Tailwind CSS v4 lewat Vite plugin                      |
| Build      | Vite 8                                                 |

## Prasyarat

- Node.js 22 atau lebih baru.
- npm; repo ini memakai `package-lock.json`.
- Akun Cloudflare dan `wrangler login` hanya diperlukan untuk deploy atau migrasi
  database remote.

## Menjalankan di lokal

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Buka <http://localhost:3000>. Cloudflare Vite plugin menjalankan SSR di runtime
Workers dan mengemulasi binding `DB` (D1) serta `MEDIA` (R2) secara lokal, jadi tidak
perlu koneksi ke Cloudflare untuk development sehari-hari.

Database lokal awalnya kosong. `npm run db:seed` mengisi tabel utama dengan data
dummy (aman dijalankan berulang). Tanpa seed halaman tetap tampil karena setiap
server function punya data fallback, tetapi data itu bukan berasal dari D1.

## Perintah

| Perintah                 | Kegunaan                                                        |
| ------------------------ | --------------------------------------------------------------- |
| `npm run dev`            | Vite dev server di port 3000                                    |
| `npm run build`          | Build produksi; sekaligus regenerate `src/routeTree.gen.ts`     |
| `npm run preview`        | Build lalu jalankan preview lokal                               |
| `npm run deploy`         | Build lalu `wrangler deploy` ke Cloudflare Workers              |
| `npx tsc --noEmit`       | Typecheck; tidak ada lint dan tidak ada test suite               |
| `npm run cf-typegen`     | Regenerate `worker-configuration.d.ts` dari `wrangler.jsonc`    |
| `npm run db:generate`    | Buat migration Drizzle baru dari `src/db/schema.ts`             |
| `npm run db:migrate`     | Terapkan migration ke D1 lokal                                  |
| `npm run db:seed`        | Isi tabel D1 lokal dengan data dummy                            |
| `npm run db:migrate:remote` | Terapkan migration ke D1 production                          |

`npm run build` tidak menjalankan typecheck, jadi jalankan `npx tsc --noEmit` secara
terpisah atau andalkan CI.

## Database

- `src/db/schema.ts` adalah sumber kebenaran skema Drizzle.
- `schema.sql` di root repo adalah referensi DDL mentah; jangan biarkan berbeda jauh
  dari `src/db/schema.ts`.
- Migration tersimpan di `src/db/migrations` dan diterapkan oleh Wrangler D1.
- Binding D1 bernama `DB`, database `db-karangpakuan`.
- Kalau `wrangler` di mesinmu punya lebih dari satu akun, set
  `CLOUDFLARE_ACCOUNT_ID` sebelum menjalankan perintah remote.

Alur perubahan skema:

```bash
# 1. ubah src/db/schema.ts dan schema.sql
npm run db:generate
npm run db:migrate
```

`drizzle-kit generate` kadang berhenti untuk menanyakan apakah sebuah kolom baru
adalah rename atau create. Ikuti petunjuk `--hints` yang ditampilkan; detailnya ada
di [AGENTS.md](./AGENTS.md).

Tabel utama:

- `profil_desa`: profil, gambar, dan kontak WhatsApp/media sosial.
- `destinasi`: detail destinasi (lokasi, jam operasional, harga tiket, daya tarik,
  aktivitas, fasilitas).
- `destinasi_galeri`: foto dan video untuk `/destinasi` dan `/galeri`.
- `paket_wisata`: daftar paket untuk `/paket-wisata`.
- `produk_lokal`, `berita`, `social_feeds`: konten homepage.
- `visi_desa`, `misi_desa`: konten `/profil`.
- `galeri`: tabel lama yang tidak dipakai lagi; gunakan `destinasi_galeri`.

## Media (R2)

- Hanya ada satu binding R2: `MEDIA` → bucket `karangpakuan-media`.
- Gambar dan video direferensikan sebagai URL absolut di kolom `image_url`,
  `media_url`, atau `thumbnail_url`.
- Rencana pembacaan publik: custom domain R2 atau URL `r2.dev`. Konfigurasi domain
  belum disimpan di repo ini; Worker tidak mem-proxy file media.
- Belum ada endpoint upload admin. Untuk sementara unggah manual:

```bash
npx wrangler r2 object put karangpakuan-media/galeri/contoh.jpg \
  --file=./contoh.jpg --remote
```

Simpan URL publik hasil unggahan ke kolom media di D1. Gunakan prefiks seperti
`galeri/`, `paket/`, dan `profil/` agar isi bucket tetap rapi.

## Deploy dan CI/CD

Deploy normal dilakukan lewat GitHub Actions:

- `.github/workflows/ci.yml` menjalankan `npm ci`, typecheck, dan build pada push ke
  `main`/`dev-backend` serta pull request.
- `.github/workflows/deploy.yml` melakukan build dan deploy saat push ke `main` atau
  lewat manual dispatch.
- `.github/workflows/db-migrate.yml` adalah workflow manual untuk menerapkan
  migration ke D1 production. Jalankan dari tab Actions, ketik `migrate` pada input
  konfirmasi.

Secret yang dibutuhkan di repository:

- `CLOUDFLARE_API_TOKEN` dengan izin Workers Scripts:Edit dan D1:Edit.
- `CLOUDFLARE_ACCOUNT_ID` milik akun production.

Akun production dikelola terpisah dari akun yang dipakai untuk development lokal.
Jangan mengandalkan `wrangler login` lokal untuk menyentuh database production.

Jika D1 production sudah pernah dibuat dari `schema.sql`, tabelnya mungkin sudah ada
tetapi riwayat `d1_migrations` masih kosong. Baseline migration awal (atau reset
database yang memang masih kosong) sebelum menjalankan workflow migrasi; kalau tidak,
perintah `CREATE TABLE` pertama akan gagal.

Deploy manual tetap bisa dilakukan dari mesin yang sudah login ke akun production:

```bash
npm run deploy
```

## Struktur proyek

```text
src/
  routes/            # halaman file-based: /, /profil, /destinasi,
                     # /paket-wisata, /galeri
  components/        # Navbar, Footer, PageHero, section bersama
  db/                # schema Drizzle, migration, dan client
  lib/db.ts          # helper binding D1 (getDB) dan R2 (getBucket)
  router.tsx
  routeTree.gen.ts   # generated; jangan diedit manual
  styles.css
schema.sql           # referensi DDL
wrangler.jsonc       # binding D1, R2, dan konfigurasi Worker
```

Setiap halaman mengikuti pola yang sama: `createServerFn` mengambil data dari D1,
`createFileRoute` memanggilnya lewat `loader`, lalu komponen membaca
`Route.useLoaderData()`.

Untuk menambah halaman, buat file baru di `src/routes/`; TanStack Router akan
menghasilkan route tree saat dev atau build. Konvensi pengembangan lain, termasuk
aturan fallback data dan UI, ada di [AGENTS.md](./AGENTS.md).
