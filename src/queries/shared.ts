import { getDB } from '../lib/db'

export const DEFAULT_WHATSAPP = '6281318375641'

export async function getWhatsappNumber(): Promise<string> {
  const row = await getDB()
    .prepare('SELECT whatsapp_1 FROM profil_desa LIMIT 1')
    .first<{ whatsapp_1: string | null }>()

  return row?.whatsapp_1 || DEFAULT_WHATSAPP
}
