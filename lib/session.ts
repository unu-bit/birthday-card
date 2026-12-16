import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE = 'host'
const DAYS = 30
const MIN_LENGTH = 12

const password = () => {
  const value = process.env.ADMIN_PASSWORD
  return value && value.length >= MIN_LENGTH ? value : null
}
const same = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())
// Signed with the password itself, so changing the password signs everyone out.
const sign = (expires: string, secret: string) => createHmac('sha256', secret).update(`host-session:${expires}`).digest('hex')

export const adminReady = () => password() !== null

export const signIn = async (attempt: string) => {
  const secret = password()
  if (!secret || !same(attempt, secret)) return false
  const expires = String(Date.now() + DAYS * 86_400_000)
  ;(await cookies()).set(COOKIE, `${expires}.${sign(expires, secret)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/admin', maxAge: DAYS * 86_400,
  })
  return true
}

export const signOut = async () => {
  ;(await cookies()).delete({ name: COOKIE, path: '/admin' })
}

export const isHost = async () => {
  const secret = password()
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  return Boolean(secret && expires && signature && same(signature, sign(expires, secret)) && Number(expires) > Date.now())
}
