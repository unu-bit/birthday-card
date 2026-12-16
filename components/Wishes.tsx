import Image from 'next/image'
import { connection } from 'next/server'
import { getWishes, type Wish } from '@/lib/guests'
import { reason } from '@/lib/reason'
import styles from './Wishes.module.css'

const load = async (): Promise<Wish[] | null> => {
  try {
    return await getWishes()
  } catch (error) {
    console.error('Loading wishes failed:', reason(error))
    return null
  }
}

export const Wishes = async () => {
  await connection()
  const wishes = await load()
  if (!wishes) return <p className={styles.note}>Ерөөлүүдийг одоо харуулж чадсангүй. Дараа дахин орж үзээрэй.</p>
  if (!wishes.length) return <p className={styles.note}>Анхны ерөөлийг та үлдээгээрэй.</p>
  return (
    <ul className={styles.list}>
      {wishes.map((wish) => (
        <li key={wish.id} className={styles.wish}>
          {wish.photoUrl && <div className={styles.photo}><Image src={wish.photoUrl} alt={`${wish.name} илгээсэн зураг`} fill unoptimized /></div>}
          <p className={styles.message}>{wish.message}</p>
          <p className={styles.from}>{wish.name}</p>
        </li>
      ))}
    </ul>
  )
}
