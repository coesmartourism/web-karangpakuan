import { getDrizzle } from '@/lib/bindings'
import { villageProfile } from '@/db/schema'

export const DEFAULT_WHATSAPP = '6281318375641'

export async function getWhatsappNumber(): Promise<string> {
  const db = getDrizzle()
  const [row] = await db
    .select({ whatsappNumber: villageProfile.whatsapp1 })
    .from(villageProfile)
    .limit(1)

  return row?.whatsappNumber || DEFAULT_WHATSAPP
}
