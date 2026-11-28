/// <reference types="../../worker-configuration" />
import { env } from 'cloudflare:workers'

export function getDB(): D1Database {
  return env.DB
}
export function getBucket(): R2Bucket {
  return env.MEDIA
}
