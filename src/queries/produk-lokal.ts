import { createServerFn } from '@tanstack/react-start'
import { desc } from 'drizzle-orm'
import { getDrizzle } from '@/lib/bindings'
import { localProduct, villageProfile } from '@/db/schema'

export const getProdukLokalPageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const db = getDrizzle()

      const [profilRows, productRows] = await db.batch([
        db
          .select({
            whatsapp1: villageProfile.whatsapp1,
          })
          .from(villageProfile)
          .limit(1),
        db
          .select({
            id: localProduct.id,
            productName: localProduct.productName,
            badge: localProduct.badge,
            badgeColor: localProduct.badgeColor,
            category: localProduct.category,
            description: localProduct.description,
            price: localProduct.price,
            imageUrl: localProduct.imageUrl,
            isFeatured: localProduct.isFeatured,
          })
          .from(localProduct)
          .orderBy(desc(localProduct.isFeatured), desc(localProduct.id)),
      ])

      return {
        whatsapp1: profilRows[0]?.whatsapp1 || '6281318375641',
        products: productRows,
      }
    } catch (error) {
      console.error('Gagal mengambil data produk lokal D1:', error)
      return {
        whatsapp1: '6281318375641',
        products: [],
      }
    }
  },
)