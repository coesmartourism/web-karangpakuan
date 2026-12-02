import { createServerFn } from '@tanstack/react-start'
import { desc, eq } from 'drizzle-orm'
import { getDrizzle } from '@/lib/bindings'
import { newsArticle, villageProfile } from '@/db/schema'

export const getInformasiPageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const db = getDrizzle()

      const [profilRows, allNews] = await db.batch([
        db
          .select({
            whatsapp1: villageProfile.whatsapp1,
          })
          .from(villageProfile)
          .limit(1),
        db
          .select({
            id: newsArticle.id,
            slug: newsArticle.slug,
            title: newsArticle.title,
            category: newsArticle.category,
            displayDate: newsArticle.displayDate,
            summary: newsArticle.summary,
            content: newsArticle.content,
            imageUrl: newsArticle.imageUrl,
          })
          .from(newsArticle)
          .orderBy(desc(newsArticle.id)),
      ])

      return {
        whatsapp1: profilRows[0]?.whatsapp1 || '6281318375641',
        articles: allNews,
      }
    } catch (error) {
      console.error('Gagal mengambil data informasi D1:', error)
      return {
        whatsapp1: '6281318375641',
        articles: [],
      }
    }
  },
)

export const getArticleDetailBySlug = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    try {
      const db = getDrizzle()
      const [profilRows, articleRows, relatedRows] = await db.batch([
        db
          .select({ whatsapp1: villageProfile.whatsapp1 })
          .from(villageProfile)
          .limit(1),
        db
          .select()
          .from(newsArticle)
          .where(eq(newsArticle.slug, slug))
          .limit(1),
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
          .limit(4),
      ])

      return {
        whatsapp1: profilRows[0]?.whatsapp1 || '6281318375641',
        article: articleRows[0] ?? null,
        relatedArticles: relatedRows
          .filter((item) => item.slug !== slug)
          .slice(0, 3),
      }
    } catch (error) {
      console.error('Gagal mengambil detail artikel D1:', error)
      return {
        whatsapp1: '6281318375641',
        article: null,
        relatedArticles: [],
      }
    }
  })