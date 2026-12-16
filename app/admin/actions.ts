'use server'

import { del } from '@vercel/blob'
import { refresh } from 'next/cache'
import { z } from 'zod'
import { db } from '@/lib/db'
import { allow } from '@/lib/rate-limit'
import { reason } from '@/lib/reason'
import { isHost, signIn, signOut } from '@/lib/session'

export type LoginState = { error?: string }

export const login = async (_: LoginState, form: FormData): Promise<LoginState> => {
  try {
    if (!(await allow('login', 10, 15))) return { error: 'Хэт олон удаа оролдлоо. 15 минутын дараа дахин оролдоно уу.' }
  } catch (error) {
    console.error('Login check failed:', reason(error))
    return { error: 'Өгөгдлийн сантай холбогдож чадсангүй.' }
  }
  if (!(await signIn(String(form.get('password') ?? '')))) return { error: 'Нууц үг буруу байна.' }
  refresh()
  return {}
}

export const logout = async () => {
  await signOut()
  refresh()
}

const removable = z.object({ id: z.uuid(), kind: z.enum(['rsvp', 'wish']) })

export const remove = async (form: FormData) => {
  if (!(await isHost())) throw new Error('Not signed in')
  const { id, kind } = removable.parse(Object.fromEntries(form))
  if (kind === 'rsvp') await db().query('delete from rsvps where id = $1', [id])
  else {
    const { rows } = await db().query<{ photo_url: string | null }>('delete from wishes where id = $1 returning photo_url', [id])
    if (rows[0]?.photo_url) await del(rows[0].photo_url)
  }
  refresh()
}
