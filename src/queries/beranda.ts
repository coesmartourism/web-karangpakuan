import { createServerFn } from '@tanstack/react-start'
import { asc, desc, eq } from 'drizzle-orm'
import { getDrizzle } from '@/lib/bindings'
import {
  destination,
  localProduct,
  newsArticle,
  socialFeed,
  villageProfile,
} from '@/db/schema'

function parseStringArray(value: string | null | undefined): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

// Server Function untuk mengambil seluruh data Homepage dari Cloudflare D1
export const getHomePageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const db = getDrizzle()

      const [profilRows, destinasiRows, produkList, beritaList, socialFeeds] =
        await db.batch([
          db
            .select({
              title: villageProfile.title,
              description: villageProfile.description,
              imageUrl: villageProfile.imageUrl,
              whatsapp1: villageProfile.whatsapp1,
            })
            .from(villageProfile)
            .limit(1),
          db
            .select({
              title: destination.title,
              category: destination.category,
              description: destination.description,
              highlightsJson: destination.highlightsJson,
              imageUrl: destination.imageUrl,
            })
            .from(destination)
            .where(eq(destination.isFeatured, 1))
            .limit(1),
          db
            .select({
              id: localProduct.id,
              productName: localProduct.productName,
              badge: localProduct.badge,
              badgeColor: localProduct.badgeColor,
              category: localProduct.category,
              description: localProduct.description,
              imageUrl: localProduct.imageUrl,
            })
            .from(localProduct)
            .where(eq(localProduct.isFeatured, 1))
            .orderBy(desc(localProduct.id))
            .limit(3),
          db
            .select({
              id: newsArticle.id,
              slug: newsArticle.slug,
              title: newsArticle.title,
              category: newsArticle.category,
              displayDate: newsArticle.displayDate,
              summary: newsArticle.summary,
              imageUrl: newsArticle.imageUrl,
            })
            .from(newsArticle)
            .orderBy(desc(newsArticle.id))
            .limit(3),
          db
            .select({
              id: socialFeed.id,
              platform: socialFeed.platform,
              postUrl: socialFeed.postUrl,
              thumbnailUrl: socialFeed.thumbnailUrl,
              captionOrTitle: socialFeed.captionOrTitle,
              viewsCount: socialFeed.viewsCount,
              isCarousel: socialFeed.isCarousel,
            })
            .from(socialFeed)
            .orderBy(asc(socialFeed.sortOrder), desc(socialFeed.id)),
        ])

      const featuredDestination = destinasiRows[0]

      return {
        profil: profilRows[0] ?? null,
        destinasiUnggulan: featuredDestination
          ? {
              title: featuredDestination.title,
              category: featuredDestination.category,
              description: featuredDestination.description,
              tags: parseStringArray(featuredDestination.highlightsJson),
              imageUrl: featuredDestination.imageUrl,
            }
          : null,
        produkList,
        beritaList,
        socialFeeds,
      }
    } catch (error) {
      console.error('Gagal mengambil data D1:', error)
      return {
        profil: null,
        destinasiUnggulan: null,
        produkList: [],
        beritaList: [],
        socialFeeds: [],
      }
    }
  },
)
