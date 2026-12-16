'use client'

import { useSyncExternalStore } from 'react'
import styles from './Countdown.module.css'

const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 1000)
  return () => clearInterval(timer)
}
const now = () => Math.floor(Date.now() / 1000)

export const Countdown = ({ start, end }: { start: number; end: number }) => {
  const seconds = useSyncExternalStore<number | null>(subscribe, now, () => null)
  if (seconds !== null && seconds * 1000 >= end) return <p className={styles.note}>Баяр болж өнгөрлөө. Ирсэн та бүхэндээ баярлалаа!</p>
  if (seconds !== null && seconds * 1000 >= start) return <p className={styles.note}>Баяр эхэллээ!</p>

  const left = seconds === null ? null : Math.ceil(start / 1000) - seconds
  const parts = [
    ['өдөр', left && Math.floor(left / 86400)], ['цаг', left && Math.floor(left / 3600) % 24],
    ['минут', left && Math.floor(left / 60) % 60], ['секунд', left && left % 60],
  ] as const
  return (
    <div>
      <p className={styles.label}>Баяр эхлэхэд</p>
      <dl className={styles.row}>
        {parts.map(([unit, value]) => (
          <div key={unit} className={styles.part}><dt>{unit}</dt><dd>{value === null ? '–' : String(value).padStart(2, '0')}</dd></div>
        ))}
      </dl>
    </div>
  )
}
