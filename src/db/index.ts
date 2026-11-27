import { drizzle } from 'drizzle-orm/d1'
import { getDB } from '../lib/db'

export function getDrizzle() {
  return drizzle(getDB())
}
