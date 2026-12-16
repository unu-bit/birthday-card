import 'server-only'
import { attachDatabasePool } from '@vercel/functions'
import { Pool } from 'pg'

let pool: Pool | undefined

// Created on first use so the build doesn't need a database.
export const db = () => {
  if (!pool) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 8000 })
    pool.on('error', (error) => console.error('Idle database connection failed:', error.message))
    attachDatabasePool(pool)
  }
  return pool
}
