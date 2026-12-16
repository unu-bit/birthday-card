'use server'

import { randomUUID } from 'node:crypto'
import { del, put } from '@vercel/blob'
import { refresh } from 'next/cache'
import { z } from 'zod'
import { db } from '@/lib/db'
import { blobReady } from '@/lib/blob'
import { allow } from '@/lib/rate-limit'
import { reason } from '@/lib/reason'

const RETRY = 'Илгээж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.'
const TOO_MANY = 'Хэт олон удаа илгээлээ. 10 минутын дараа дахин оролдоно уу.'
const MAX_PHOTO = 900_000

const text = (max: number, missing: string) =>
  z.string().transform((s) => s.replace(/\s+/g, ' ').trim()).pipe(z.string().min(1, missing).max(max, `${max} тэмдэгтээс хэтрүүлэхгүй бичнэ үү.`))
const name = text(60, 'Нэрээ бичнэ үү.')

const rsvpSchema = z.object({
  name,
  phone: z.string().transform((s) => s.replace(/\D/g, '').replace(/^976(?=\d{8}$)/, ''))
    .pipe(z.string().regex(/^\d{8}$/, 'Утасны 8 оронтой дугаараа бичнэ үү.')),
  attending: z.enum(['yes', 'no'], 'Ирэх эсэхээ сонгоно уу.'),
  adults: z.coerce.number().int().min(1).max(20).catch(1),
  children: z.coerce.number().int().min(0).max(20).catch(0),
})

const wishSchema = z.object({
  name,
  message: z.string().transform((s) => s.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim())
    .pipe(z.string().min(1, 'Ерөөлөө бичнэ үү.').max(500, '500 тэмдэгтээс хэтрүүлэхгүй бичнэ үү.')),
})

type Errors = Partial<Record<'name' | 'phone' | 'attending' | 'message' | 'photo' | 'form', string>>
export type RsvpAnswer = { name: string; phone: string; attending: boolean; adults: number; children: number }
export type RsvpState = { sent?: RsvpAnswer; updated?: boolean; errors?: Errors }
export type WishState = { sent?: string; errors?: Errors }

const firstErrors = (error: z.ZodError): Errors =>
  Object.fromEntries(error.issues.toReversed().map((issue) => [issue.path[0], issue.message]))

export const sendRsvp = async (_: RsvpState, form: FormData): Promise<RsvpState> => {
  const parsed = rsvpSchema.safeParse({ ...Object.fromEntries(form), attending: form.get('attending') ?? undefined })
  if (!parsed.success) return { errors: firstErrors(parsed.error) }
  const attending = parsed.data.attending === 'yes'
  const answer: RsvpAnswer = {
    name: parsed.data.name, phone: parsed.data.phone, attending,
    adults: attending ? parsed.data.adults : 0, children: attending ? parsed.data.children : 0,
  }
  try {
    if (!(await allow('rsvp', 40, 10))) return { errors: { form: TOO_MANY } }
    const { rows } = await db().query<{ updated: boolean }>(
      `insert into rsvps (phone, name, attending, adults, children) values ($1, $2, $3, $4, $5)
       on conflict (phone) do update set name = excluded.name, attending = excluded.attending,
         adults = excluded.adults, children = excluded.children, updated_at = now()
       returning (xmax <> 0) as updated`,
      [answer.phone, answer.name, answer.attending, answer.adults, answer.children],
    )
    return { sent: answer, updated: rows[0].updated }
  } catch (error) {
    console.error('RSVP failed:', reason(error))
    return { errors: { form: RETRY } }
  }
}

const readJpeg = async (file: File) => {
  if (file.size > MAX_PHOTO) return null
  const bytes = Buffer.from(await file.arrayBuffer())
  return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? bytes : null
}

export const sendWish = async (_: WishState, form: FormData): Promise<WishState> => {
  const parsed = wishSchema.safeParse({ name: form.get('name') ?? '', message: form.get('message') ?? '' })
  if (!parsed.success) return { errors: firstErrors(parsed.error) }
  const file = form.get('photo')
  const hasPhoto = blobReady() && file instanceof File && file.size > 0
  let photoUrl: string | null = null
  try {
    if (!(await allow('wish', 25, 10))) return { errors: { form: TOO_MANY } }
    if (hasPhoto) {
      const jpeg = await readJpeg(file)
      if (!jpeg) return { errors: { photo: 'Энэ зургийг нээж чадсангүй. Өөр зураг сонгоно уу.' } }
      photoUrl = (await put(`wishes/${randomUUID()}.jpg`, jpeg, { access: 'public', contentType: 'image/jpeg' })).url
    }
    await db().query('insert into wishes (name, message, photo_url) values ($1, $2, $3)', [parsed.data.name, parsed.data.message, photoUrl])
  } catch (error) {
    console.error('Wish failed:', reason(error))
    if (photoUrl) await del(photoUrl).catch(() => console.error('Orphaned photo:', photoUrl))
    return { errors: { form: RETRY } }
  }
  refresh()
  return { sent: parsed.data.name }
}
