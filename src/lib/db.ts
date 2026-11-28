/// <reference types="../../worker-configuration" />
import { env } from 'cloudflare:workers'

export function getDB(): D1Database {
  return (env as unknown as { DB: D1Database }).DB
}
export function getBucket(): R2Bucket {
  return (env as unknown as { MEDIA: R2Bucket }).MEDIA
}
