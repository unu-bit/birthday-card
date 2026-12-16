'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import type { Photo } from '@/lib/party'
import styles from './Carousel.module.css'

export const Carousel = ({ photos, name }: { photos: Photo[]; name: string }) => {
  const track = useRef<HTMLUListElement>(null)
  const [current, setCurrent] = useState(0)

  const onScroll = () => {
    const el = track.current
    if (!el) return
    const middle = el.scrollLeft + el.clientWidth / 2
    const distance = (c: Element) => Math.abs((c as HTMLElement).offsetLeft + c.clientWidth / 2 - middle)
    const slides = [...el.children]
    setCurrent(slides.reduce((best, slide, i) => (distance(slide) < distance(slides[best]) ? i : best), 0))
  }
  const go = (i: number) => {
    const el = track.current
    const slide = el?.children[i] as HTMLElement | undefined
    if (el && slide) el.scrollTo({ left: slide.offsetLeft - (el.clientWidth - slide.clientWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return (
    <div>
      <ul ref={track} className={styles.track} onScroll={onScroll} tabIndex={0} aria-label="Зургууд">
        {photos.map((photo, i) => (
          <li key={photo.id} className={styles.slide} data-current={i === current}>
            <figure className={styles.print}>
              <div className={styles.photo} style={{ aspectRatio: Math.min(4 / 3, Math.max(3 / 4, photo.width / photo.height)) }}>
                <Image src={photo.src} alt={photo.caption ? `${name}: ${photo.caption}` : `${name}, ${i + 1}-р зураг`} fill sizes="(min-width: 560px) 400px, 76vw" />
              </div>
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
      <div className={styles.bar} data-quiet>
        <button type="button" className={styles.arrow} onClick={() => go(current - 1)} disabled={current === 0} aria-label="Өмнөх зураг">‹</button>
        <span className={styles.count}>{current + 1} / {photos.length}</span>
        <button type="button" className={styles.arrow} onClick={() => go(current + 1)} disabled={current === photos.length - 1} aria-label="Дараагийн зураг">›</button>
      </div>
    </div>
  )
}
