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
} from '@/db/schema'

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
        vision: null,
        missions: [],
        destinations: [],
        galleries: [],
        packages: [],
        products: [],
        articles: [],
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
    ])

    return {
      authenticated: true,
      profil: profilRows[0] ?? null,
      vision: visionRows[0] ?? null,
      missions,
      destinations,
      galleries,
      packages,
      products,
      articles,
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
      tiktokHandle?: string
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
      instagramHandle: data.instagramHandle || '@basisirmudademang',
      tiktokHandle: data.tiktokHandle || '@basisirmudademang',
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
            deskripsi: 'Menghadirkan wisata berbasis pembelajaran budaya dan lingkungan.',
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
      category: string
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
    }) => data,
  )
  .handler(async ({ data }) => {
    assertAdmin()
    const db = getDrizzle()
    const highlights = (data.highlightsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      slug:
        data.slug?.trim() ||
        `${toSlug(data.title)}-${Date.now().toString().slice(-4)}`,
      title: data.title,
      category: data.category || 'Wisata Alam',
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
      subLocation: string
      duration: string
      capacity: string
      price: string
      priceUnit?: string
      isPopular: number
      description: string
      facilitiesText: string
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

    const payload = {
      slug:
        data.slug?.trim() ||
        `${toSlug(data.title)}-${Date.now().toString().slice(-4)}`,
      categoryBadge: data.categoryBadge,
      subLocation: data.subLocation,
      title: data.title,
      description: data.description,
      duration: data.duration,
      capacity: data.capacity,
      price: data.price,
      priceUnit: data.priceUnit || '/ orang',
      isPopular: data.isPopular ? 1 : 0,
      highlightLabel: data.isPopular ? 'Terpopuler' : null,
      facilitiesJson: JSON.stringify(
        facilities.length > 0 ? facilities : ['Pemandu lokal', 'Tiket masuk'],
      ),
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