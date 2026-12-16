import 'server-only'
import { createHash } from 'node:crypto'
import { ipAddress } from '@vercel/functions'
import { headers } from 'next/headers'
import { db } from './db'

// Mobile carriers put many guests behind one address, so keep guest limits generous.
export const allow = async (action: string, max: number, minutes: number) => {
  const ip = ipAddress(await headers()) ?? 'local'
  const key = createHash('sha256').update(`${action}:${ip}`).digest('hex')
  const { rows } = await db().query<{ hits: number }>(
    `insert into rate_limits (key) values ($1)
     on conflict (key) do update set
       hits = case when rate_limits.started_at < now() - make_interval(mins => $2) then 1 else rate_limits.hits + 1 end,
       started_at = case when rate_limits.started_at < now() - make_interval(mins => $2) then now() else rate_limits.started_at end
     returning hits`,
    [key, minutes],
  )
  return rows[0].hits <= max
}
