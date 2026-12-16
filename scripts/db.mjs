// Creates the tables. Safe to run again. Usage: pnpm db:setup
import { readFile } from 'node:fs/promises'
import pg from 'pg'

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set. Run `vercel env pull .env.local` first.')
const client = new pg.Client({ connectionString: url })
await client.connect()
try {
  await client.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'))
  console.log('Tables are ready.')
} finally {
  await client.end()
}
