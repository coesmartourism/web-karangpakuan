import { env } from 'cloudflare:workers'
import { drizzle } from 'drizzle-orm/d1'

export function getDrizzle() {
  return drizzle(env.DB)
}

export function getBucket(): R2Bucket {
  return env.MEDIA
}
