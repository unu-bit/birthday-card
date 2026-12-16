import 'server-only'
import { db } from './db'

export type Wish = { id: string; name: string; message: string; photoUrl: string | null }
export type Rsvp = { id: string; name: string; phone: string; attending: boolean; adults: number; children: number }

export const getWishes = async () => {
  const { rows } = await db().query<Wish>(
    'select id, name, message, photo_url as "photoUrl" from wishes order by created_at desc limit 200',
  )
  return rows
}

export const getRsvps = async () => {
  const { rows } = await db().query<Rsvp>(
    'select id, name, phone, attending, adults, children from rsvps order by attending desc, updated_at desc',
  )
  return rows
}
