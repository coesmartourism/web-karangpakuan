import { createServerFn } from '@tanstack/react-start'
import { getRequest, setCookie, deleteCookie } from '@tanstack/react-start/server'
import { desc, eq, asc } from 'drizzle-orm'
import { env } from 'cloudflare:workers'
import { getDrizzle } from '@/lib/bindings'
import {
  villageProfile,
  destination,
  destinationGallery,
  tourPackage,
  localProduct,
  newsArticle,
  villageVision,
  villageMission,
  socialFeed,
} from '@/db/schema'

export interface ProfilPageTextContent {
  shortProfileHeading: string
  shortProfileP1: string
  shortProfileP2: string
  shortProfileP3: string
  historyImageTitle: string
  historyEstYear: string
  historyP1: string
  historyP2: string
  historyQuote: string
  pokdarwisTitle: string
  pokdarwisBadge: string
  pokdarwisDescription: string
}

export const defaultProfilPageText: ProfilPageTextContent = {
  shortProfileHeading:
    'Harmoni Alam Pegunungan, Waduk Jatigede, dan Kearifan Lokal Priangan',
  shortProfileP1:
    'Desa Karangpakuan terletak di Kecamatan Darmaraja, Kabupaten Sumedang, Jawa Barat, dengan karakteristik wilayah perbukitan, lahan pertanian, perkebunan, dan kawasan pesisir Waduk Jatigede. Memiliki luas wilayah sekitar 930 hektare dengan ketinggian 278 mdpl, desa ini terdiri dari dua dusun, yaitu Dusun Ancol dan Dusun Karanganyar, dengan 4 RW dan 25 RT, berpenduduk 4.431 jiwa (1.652 KK).',
  shortProfileP2:
    'Masyarakat Karangpakuan memiliki potensi ekonomi di bidang pertanian, perkebunan, peternakan, perikanan, perdagangan, dan UMKM. Didukung kelembagaan aktif seperti PKK, Karang Taruna, kelompok tani, LPMD, dan Pokdarwis, desa ini terus memajukan potensi lokal secara partisipatif.',
  shortProfileP3:
    'Keberadaan Waduk Jatigede menjadi daya tarik utama ekowisata, salah satunya melalui Basisir Muda Demang (BMD) dengan wisata pesisir, camping, kuliner, memancing, dan perahu wisata menuju desa wisata berkelanjutan.',
  historyImageTitle: 'Pesisir Karang Pakuan',
  historyEstYear: 'Est. 1929',
  historyP1:
    'Desa Karangpakuan merupakan salah satu desa di Kecamatan Darmaraja, Kabupaten Sumedang, Jawa Barat, yang awalnya merupakan bagian dari wilayah administratif Desa Cipaku. Seiring perkembangan penduduk dan kebutuhan pelayanan pemerintahan, muncul aspirasi pemekaran yang dibahas melalui rapat desa pada 26 September dan 7 November 1979. Hasilnya, wilayah Desa Cipaku dimekarkan menjadi tiga desa, yaitu Karangpakuan, Cipaku, dan Pakualam. Pemekaran tersebut kemudian disahkan melalui SK Bupati Sumedang Nomor 27/Op-440-Pem/Bup/Sk/81 tanggal 31 Januari 1981.',
  historyP2:
    'Selain sejarah pembentukannya, Karangpakuan juga memiliki catatan perjuangan kemerdekaan Indonesia. Pada tahun 1947–1949, masyarakat wilayah Cipaku turut berjuang melalui Laskar Rakyat di bawah pimpinan Mayor Ribut, Kapten Suparman, Mayor Darsono, dan Mayor Salitonga. Perjuangan tersebut meninggalkan kisah pengorbanan warga, di antaranya Salinga, Sarya, dan Mayor Suroyo. Hingga kini, sejarah tersebut menjadi bagian dari identitas Desa Karangpakuan yang menjunjung tinggi nilai keberanian, persatuan, gotong royong, dan semangat membangun desa.',
  historyQuote:
    'Desa Wisata Karangpakuan — Menikmati Alam, Mengenal Budaya, dan Merasakan Kehangatan Masyarakat Desa.',
  pokdarwisTitle: 'Sinergi Bersama Pokdarwis Karang Pakuan',
  pokdarwisBadge: 'Komunitas Mandiri',
  pokdarwisDescription:
    'Pokdarwis Tembong Agung merupakan organisasi masyarakat Desa Karangpakuan yang disahkan pada 5 April 2024 melalui SK Kepala DISPARBUDPORA Kabupaten Sumedang Nomor 06 Tahun 2024. Pokdarwis berperan sebagai penggerak pengembangan pariwisata, pemberdayaan masyarakat, penerapan Sapta Pesona, serta pelestarian lingkungan. Pengelolaan Desa Wisata Karangpakuan dilakukan melalui kolaborasi Pemerintah Daerah, DISPARBUDPORA, Pemerintah Desa, BUMDes Medal Pakuan, dan Pokdarwis Tembong Agung. Pengembangan wisata mencakup destinasi alam dan ziarah, pemberdayaan UMKM lokal, wisata edukasi, paket wisata Karangpakuan Bites dan Karangpakuan Budaya, serta event tahunan seperti Parade Perahu dan Munggahan. Melalui sinergi tersebut, Pokdarwis berperan dalam pengembangan potensi wisata, sedangkan pengelola BMD menjalankan operasional dan pelayanan wisata untuk mendukung pariwisata berkelanjutan serta perekonomian masyarakat desa.',
}

export function parseProfilExtraText(raw?: string | null): ProfilPageTextContent {
  if (!raw) return defaultProfilPageText
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && parsed.shortProfileP1) {
      return {
        ...defaultProfilPageText,
        ...parsed,
      }
    }
  } catch {
    // Jika masih string handle biasa, pakai default
  }
  return defaultProfilPageText
}

function isAuthenticated(): boolean {
  try {
    const req = getRequest()
    const cookie = req?.headers.get('cookie') || ''
    return cookie.includes('kp_admin_auth=1')
  } catch {
    return false
  }
}

function assertAdmin() {
  if (!isAuthenticated()) {
    throw new Error('Sesi admin tidak valid. Silakan login kembali.')
  }
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export const loginAdmin = createServerFn({ method: 'POST' })
  .validator((password: string) => password)
  .handler(async ({ data: password }) => {
    const expected =
      (env as unknown as { ADMIN_PASSWORD?: string }).ADMIN_PASSWORD ||
      'karangpakuan2026'

    if (password !== expected) {
      return { success: false, message: 'Password admin salah.' }
    }

    setCookie('kp_admin_auth', '1', {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 12,
      sameSite: 'lax',
    })

    return { success: true, message: 'Login berhasil' }
  })

export const logoutAdmin = createServerFn({ method: 'POST' }).handler(
  async () => {
    deleteCookie('kp_admin_auth', { path: '/' })
    return { success: true }
  },
)

export const getAdminDashboardData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const authenticated = isAuthenticated()
    if (!authenticated) {
      return {
        authenticated: false,
        profil: null,
        profilPageText: defaultProfilPageText,
        vision: null,
        missions: [],
        destinations: [],
        galleries: [],
        packages: [],
        products: [],
        articles: [],
        socialFeeds: [],
      }
    }

    const db = getDrizzle()
    const [
      profilRows,
      visionRows,
      missions,
      destinations,
      galleries,
      packages,
      products,
      articles,
      socialFeeds,
    ] = await db.batch([
      db.select().from(villageProfile).limit(1),
      db.select().from(villageVision).limit(1),
      db.select().from(villageMission).orderBy(asc(villageMission.sortOrder)),
      db.select().from(destination).orderBy(desc(destination.id)),
      db
        .select()
        .from(destinationGallery)
        .orderBy(asc(destinationGallery.sortOrder), desc(destinationGallery.id)),
      db
        .select()
        .from(tourPackage)
        .orderBy(asc(tourPackage.sortOrder), desc(tourPackage.id)),
      db.select().from(localProduct).orderBy(desc(localProduct.id)),
      db.select().from(newsArticle).orderBy(desc(newsArticle.id)),
      db
        .select()
        .from(socialFeed)
        .orderBy(asc(socialFeed.sortOrder), desc(socialFeed.id)),
    ])

    const profilRow = profilRows[0] ?? null

    return {
      authenticated: true,
      profil: profilRow,
      profilPageText: parseProfilExtraText(profilRow?.tiktokHandle),
      vision: visionRows[0] ?? null,
      missions,
      destinations,
      galleries,
      packages,
      products,
      articles,
      socialFeeds,
    }
  },
)

// ==================== 1. PROFIL DESA & HALAMAN /PROFIL ====================
export const saveVillageProfile = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      title: string
      description: string
      imageUrl?: string
      shortProfileImage?: string
      historyImage?: string
      pokdarwisImage?: string
      whatsapp1?: string
      whatsapp2?: string
      instagramHandle?: string
      profilPageText?: ProfilPageTextContent
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const payload = {
      title: data.title,
      description: data.description,
      imageUrl: data.imageUrl || null,
      shortProfileImage: data.shortProfileImage || null,
      historyImage: data.historyImage || null,
      pokdarwisImage: data.pokdarwisImage || null,
      whatsapp1: data.whatsapp1 || '6281318375641',
      whatsapp2: data.whatsapp2 || null,
      instagramHandle: data.instagramHandle || '@pokdarwis_tembong_agung',
      tiktokHandle: JSON.stringify(
        data.profilPageText || defaultProfilPageText,
      ),
    }

    if (data.id) {
      await db
        .update(villageProfile)
        .set(payload)
        .where(eq(villageProfile.id, data.id))
    } else {
      await db.insert(villageProfile).values(payload)
    }
    return { success: true }
  })

export const saveVillageVision = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      period: string
      visionTitle: string
      quote: string
      pillarsJson?: string
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const payload = {
      period: data.period,
      visionTitle: data.visionTitle,
      quote: data.quote,
      pillarsJson:
        data.pillarsJson ||
        JSON.stringify([
          {
            huruf: 'B',
            judul: 'Bersih & Lestari',
            deskripsi: 'Menjaga kelestarian alam pesisir Waduk Jatigede.',
          },
          {
            huruf: 'E',
            judul: 'Edukatif',
            deskripsi:
              'Menghadirkan wisata berbasis pembelajaran budaya dan lingkungan.',
          },
          {
            huruf: 'R',
            judul: 'Ramah Wisatawan',
            deskripsi: 'Pelayanan hangat khas masyarakat Sunda.',
          },
        ]),
    }

    if (data.id) {
      await db
        .update(villageVision)
        .set(payload)
        .where(eq(villageVision.id, data.id))
    } else {
      await db.insert(villageVision).values(payload)
    }
    return { success: true }
  })

export const saveVillageMission = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      sortOrder: number
      title: string
      description: string
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const payload = {
      sortOrder: Number(data.sortOrder) || 1,
      title: data.title,
      description: data.description,
    }

    if (data.id) {
      await db
        .update(villageMission)
        .set(payload)
        .where(eq(villageMission.id, data.id))
    } else {
      await db.insert(villageMission).values(payload)
    }
    return { success: true }
  })

export const deleteVillageMission = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    assertAdmin()
    const db = getDrizzle()
    await db.delete(villageMission).where(eq(villageMission.id, id))
    return { success: true }
  })

// ==================== 2. DESTINASI ====================
export const saveDestination = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      title: string
      slug?: string
      category?: string
      badgeLocation?: string
      subLocation?: string
      isFeatured: number
      description: string
      imageUrl?: string
      locationText?: string
      operatingHours?: string
      ticketPrice?: string
      ticketUnit?: string
      highlightsText?: string
      activitiesJson?: string
      facilitiesText?: string
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const highlights = (data.highlightsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const defaultIcons = [
      'parkir',
      'toilet',
      'gazebo',
      'kuliner',
      'musholla',
      'lainnya',
    ] as const
    const rawFacilities = (data.facilitiesText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const facilitiesArray =
      rawFacilities.length > 0
        ? rawFacilities.map((nama, idx) => ({
            icon: defaultIcons[idx % defaultIcons.length],
            nama,
            isMore: nama.toLowerCase().includes('lainnya'),
          }))
        : [
            { icon: 'parkir', nama: 'Area Parkir' },
            { icon: 'toilet', nama: 'Toilet Bersih' },
            { icon: 'gazebo', nama: 'Gazebo Santai' },
            { icon: 'kuliner', nama: 'Warung Kuliner' },
            { icon: 'musholla', nama: 'Musholla' },
            { icon: 'lainnya', nama: 'Fasilitas Lainnya', isMore: true },
          ]

    // Jika tambah baru (!data.id), buat slug unik dari judul + timestamp agar tidak kena UNIQUE constraint
    const baseSlug = toSlug(data.title) || 'destinasi'
    const finalSlug = data.id
      ? data.slug?.trim() || `${baseSlug}-${data.id}`
      : `${baseSlug}-${Date.now().toString().slice(-5)}`

    const payload = {
      slug: finalSlug,
      title: data.title,
      badgeLocation: data.badgeLocation || data.title,
      subLocation: data.subLocation || 'Waduk Jatigede, Sumedang',
      isFeatured: data.isFeatured ? 1 : 0,
      description: data.description,
      imageUrl: data.imageUrl || null,
      locationText: data.locationText || 'Desa Karangpakuan, Sumedang',
      operatingHours: data.operatingHours || '08.00 – 17.00 WIB',
      ticketPrice: data.ticketPrice || 'Rp10.000',
      ticketUnit: data.ticketUnit || '/ orang',
      highlightsJson: JSON.stringify(
        highlights.length > 0 ? highlights : ['Wisata Alam', 'Spot Foto'],
      ),
      activitiesJson:
        data.activitiesJson ||
        JSON.stringify([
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
        ]),
      facilitiesJson: JSON.stringify(facilitiesArray),
    }

    if (data.id) {
      await db
        .update(destination)
        .set(payload)
        .where(eq(destination.id, data.id))
    } else {
      await db.insert(destination).values(payload)
    }
    return { success: true }
  })

export const deleteDestination = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    assertAdmin()
    const db = getDrizzle()
    await db.delete(destination).where(eq(destination.id, id))
    return { success: true }
  })

// ==================== 3. GALERI FOTO & VIDEO ====================
export const saveGalleryMedia = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      type: 'foto' | 'video'
      title: string
      subtitle?: string
      duration?: string
      mediaUrl?: string
      thumbnailUrl?: string
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const payload = {
      type: data.type,
      title: data.title,
      subtitle: data.subtitle || null,
      duration: data.type === 'video' ? data.duration || '02:30' : null,
      mediaUrl: data.mediaUrl || null,
      thumbnailUrl: data.thumbnailUrl || data.mediaUrl || null,
    }

    if (data.id) {
      await db
        .update(destinationGallery)
        .set(payload)
        .where(eq(destinationGallery.id, data.id))
    } else {
      await db.insert(destinationGallery).values(payload)
    }
    return { success: true }
  })

export const deleteGalleryMedia = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    assertAdmin()
    const db = getDrizzle()
    await db.delete(destinationGallery).where(eq(destinationGallery.id, id))
    return { success: true }
  })

// ==================== 4. PAKET WISATA ====================
export const saveTourPackage = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      title: string
      slug?: string
      categoryBadge: string
      duration: string
      capacity: string
      price: string
      priceUnit?: string
      groupPrice?: string
      groupPriceUnit?: string
      isPopular: number
      description: string
      rundownUrl?: string
      facilitiesText: string
      commonFacilitiesText?: string
      isBarcodeImage?: boolean
      barcodeMapUrl?: string
      videoUrl?: string
      imageUrl?: string
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const facilities = data.facilitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const commonFacilities = (data.commonFacilitiesText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const metaPayload = {
      facilities:
        facilities.length > 0 ? facilities : ['Pemandu lokal', 'Tiket masuk'],
      commonFacilities,
      rundownUrl: data.rundownUrl?.trim() || '',
      groupPrice: data.groupPrice?.trim() || '',
      groupPriceUnit: data.groupPriceUnit?.trim() || '',
      isBarcodeImage: Boolean(data.isBarcodeImage),
      barcodeMapUrl: data.barcodeMapUrl?.trim() || '',
      videoUrl: data.videoUrl?.trim() || '',
    }

    const payload = {
      slug:
        data.slug?.trim() ||
        `${toSlug(data.title)}-${Date.now().toString().slice(-4)}`,
      categoryBadge: data.categoryBadge,
      subLocation: 'Desa Wisata Karangpakuan',
      title: data.title,
      description: data.description,
      duration: data.duration,
      capacity: data.capacity,
      price: data.price,
      priceUnit: data.priceUnit?.trim() || '/ orang',
      isPopular: data.isPopular ? 1 : 0,
      highlightLabel: data.isPopular ? 'Terpopuler' : null,
      facilitiesJson: JSON.stringify(metaPayload),
      imageUrl: data.imageUrl || null,
    }

    if (data.id) {
      await db
        .update(tourPackage)
        .set(payload)
        .where(eq(tourPackage.id, data.id))
    } else {
      await db.insert(tourPackage).values(payload)
    }
    return { success: true }
  })

export const deleteTourPackage = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    assertAdmin()
    const db = getDrizzle()
    await db.delete(tourPackage).where(eq(tourPackage.id, id))
    return { success: true }
  })

// ==================== 5. PRODUK LOKAL UMKM ====================
export const saveLocalProduct = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      productName: string
      badge: string
      badgeColor?: string
      category: string
      description: string
      price?: string
      imageUrl?: string
      isFeatured: number
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const payload = {
      productName: data.productName,
      badge: data.badge,
      badgeColor: data.badgeColor || 'bg-amber-600 text-white',
      category: data.category,
      description: data.description,
      price: data.price || null,
      imageUrl: data.imageUrl || null,
      isFeatured: data.isFeatured ? 1 : 0,
    }

    if (data.id) {
      await db
        .update(localProduct)
        .set(payload)
        .where(eq(localProduct.id, data.id))
    } else {
      await db.insert(localProduct).values(payload)
    }
    return { success: true }
  })

export const deleteLocalProduct = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    assertAdmin()
    const db = getDrizzle()
    await db.delete(localProduct).where(eq(localProduct.id, id))
    return { success: true }
  })

// ==================== 6. BERITA & AGENDA ====================
export const saveNewsArticle = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      title: string
      slug?: string
      category: string
      displayDate: string
      summary: string
      content: string
      imageUrl?: string
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const payload = {
      slug:
        data.slug?.trim() ||
        `${toSlug(data.title)}-${Date.now().toString().slice(-4)}`,
      title: data.title,
      category: data.category,
      displayDate: data.displayDate,
      summary: data.summary,
      content: data.content,
      imageUrl: data.imageUrl || null,
    }

    if (data.id) {
      await db
        .update(newsArticle)
        .set(payload)
        .where(eq(newsArticle.id, data.id))
    } else {
      await db.insert(newsArticle).values(payload)
    }
    return { success: true }
  })

export const deleteNewsArticle = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    assertAdmin()
    const db = getDrizzle()
    await db.delete(newsArticle).where(eq(newsArticle.id, id))
    return { success: true }
  })

// ==================== 7. KONTEN SOSIAL MEDIA (INSTAGRAM & TIKTOK) ====================
export const saveSocialFeed = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      id?: number
      platform: 'instagram' | 'tiktok'
      postUrl: string
      thumbnailUrl?: string
      captionOrTitle?: string
      viewsCount?: string
      isCarousel?: number
      sortOrder?: number
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const cleanUrl = data.postUrl.trim()

    const payload = {
      platform: data.platform,
      postUrl: cleanUrl,
      thumbnailUrl: data.thumbnailUrl?.trim() || null,
      captionOrTitle:
        data.captionOrTitle?.trim() ||
        (data.platform === 'instagram'
          ? 'Postingan Instagram Desa Wisata Karang Pakuan'
          : 'Video TikTok Desa Wisata Karang Pakuan'),
      viewsCount:
        data.platform === 'tiktok' ? data.viewsCount?.trim() || '1,2 rb' : null,
      isCarousel: data.platform === 'instagram' ? (data.isCarousel ? 1 : 0) : 0,
      sortOrder: Number(data.sortOrder) || 0,
    }

    if (data.id) {
      await db
        .update(socialFeed)
        .set(payload)
        .where(eq(socialFeed.id, data.id))
    } else {
      await db.insert(socialFeed).values(payload)
    }
    return { success: true }
  })

export const deleteSocialFeed = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    assertAdmin()
    const db = getDrizzle()
    await db.delete(socialFeed).where(eq(socialFeed.id, id))
    return { success: true }
  })

// ==================== 8. HAPUS FILE DARI CLOUDFLARE R2 ====================
export const deleteUploadedMedia = createServerFn({ method: 'POST' })
  .validator((url: string) => url)
  .handler(async ({ data: url }) => {
    assertAdmin()
    if (!url) return { success: true }

    try {
      const workerEnv = env as unknown as {
        MEDIA?: R2Bucket
        R2_BUCKET?: R2Bucket
        BUCKET?: R2Bucket
      }
      const bucket = workerEnv.MEDIA || workerEnv.R2_BUCKET || workerEnv.BUCKET

      if (bucket) {
        const cleanPath = url.split('?')[0]
        const key = cleanPath.includes('/api/media/')
          ? cleanPath.split('/api/media/')[1]
          : cleanPath.split('/').pop()

        if (key) {
          await bucket.delete(decodeURIComponent(key))
        }
      }
    } catch (err) {
      console.error('Gagal menghapus file dari R2:', err)
    }

    return { success: true }
  })