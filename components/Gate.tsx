'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import toono from '@/public/art/toono.webp'
import { Art } from './Art'
import styles from './Gate.module.css'

gsap.registerPlugin(useGSAP)

// You lie on your back in the ger and look up. Touch the toono and you rise through it into the sky.
export const Gate = ({ title, onEnter, onDone }: { title: string; onEnter: () => void; onDone: () => void }) => {
  const root = useRef<HTMLButtonElement>(null)
  const entered = useRef(false)
  const { contextSafe } = useGSAP({ scope: root })

  const enter = () => {
    if (entered.current) return
    entered.current = true
    onEnter()
    contextSafe(rise)()
  }
  const rise = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(root.current, { autoAlpha: 0, duration: 0.4, onComplete: onDone })
      return
    }
    gsap.timeline({ onComplete: onDone })
      .to(`.${styles.patch}`, { y: 60, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, 0)
      .to(`.${styles.ring}`, { scale: 0.96, duration: 0.3, ease: 'power2.out' }, 0)
      .to(`.${styles.ring}`, { scale: 5.5, rotation: 32, duration: 1.5, ease: 'power2.in' }, 0.3)
      .to(root.current, { autoAlpha: 0, duration: 0.3 }, 1.5)
  }

  return (
    <button ref={root} type="button" className={styles.gate} onClick={enter} aria-label={`${title}. Урилгыг нээх`}>
      <span className={styles.ring}><span className={styles.sway}><Art src={toono} eager /></span></span>
      <span className={styles.patch}>
        <span className={styles.title}>{title}</span>
        <span className={styles.hint}>Тоонон дээр дарж урилгаа нээгээрэй</span>
      </span>
    </button>
  )
}
