import type { Metadata } from 'next'
import { Suspense } from 'react'
import { blobReady } from '@/lib/blob'
import { getRsvps, getWishes } from '@/lib/guests'
import { adminReady, isHost } from '@/lib/session'
import { logout } from './actions'
import { LoginForm } from './LoginForm'
import { RemoveButton } from './RemoveButton'
import styles from './admin.module.css'

export const metadata: Metadata = { title: 'Зочдын жагсаалт' }

const Lists = async () => {
  const [rsvps, wishes] = await Promise.all([getRsvps(), getWishes()])
  const coming = rsvps.filter((r) => r.attending)
  const sum = (key: 'adults' | 'children') => coming.reduce((total, r) => total + r[key], 0)
  return (
    <>
      <dl className={styles.totals}>
        <div><dt>Том хүн</dt><dd>{sum('adults')}</dd></div>
        <div><dt>Хүүхэд</dt><dd>{sum('children')}</dd></div>
        <div><dt>Ирэхгүй</dt><dd>{rsvps.length - coming.length}</dd></div>
      </dl>
      <h2>Хариу ({rsvps.length})</h2>
      <ul className={styles.list}>
        {rsvps.map((r) => (
          <li key={r.id}>
            <div>
              <strong>{r.name}</strong> <a href={`tel:+976${r.phone}`}>{r.phone}</a>
              <p>{r.attending ? `Ирнэ: том хүн ${r.adults}, хүүхэд ${r.children}` : 'Ирж чадахгүй'}</p>
            </div>
            <RemoveButton id={r.id} kind="rsvp" name={r.name} />
          </li>
        ))}
      </ul>
      <h2>Ерөөл ({wishes.length})</h2>
      <ul className={styles.list}>
        {wishes.map((w) => (
          <li key={w.id}>
            <div>
              <strong>{w.name}</strong>
              <p>{w.message}</p>
              {w.photoUrl && <a href={w.photoUrl} target="_blank" rel="noopener noreferrer">Зураг харах</a>}
            </div>
            <RemoveButton id={w.id} kind="wish" name={w.name} />
          </li>
        ))}
      </ul>
      {!blobReady() && <p className={styles.hint}>Зочид зураг хавсаргах боломж унтраалттай байна (Vercel Blob холбоогүй).</p>}
      <form action={logout}><button className="button quiet">Гарах</button></form>
    </>
  )
}

const Panel = async () => {
  if (await isHost()) return <Lists />
  return adminReady() ? <LoginForm /> : <p>ADMIN_PASSWORD тохируулаагүй, эсвэл 12 тэмдэгтээс богино байна.</p>
}

export default function Admin() {
  return (
    <main className={styles.page}>
      <h1>Зочдын жагсаалт</h1>
      <Suspense fallback={<p>Ачаалж байна…</p>}><Panel /></Suspense>
    </main>
  )
}
