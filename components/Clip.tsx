'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Video } from '@/lib/party'
import styles from './Clip.module.css'
import { useMusic } from './Music'

type Connection = { saveData?: boolean }
const maySelfPlay = () =>
  !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator as Navigator & { connection?: Connection }).connection?.saveData

// Plays silently while on screen. With sound on, the music waits and the normal video controls appear.
export const Clip = ({ video, name }: { video: Video; name: string }) => {
  const ref = useRef<HTMLVideoElement>(null)
  const release = useRef<(() => void) | null>(null)
  const [playing, setPlaying] = useState(false)
  const [sound, setSound] = useState(false)
  const { hold } = useMusic()

  const mute = useCallback(() => {
    if (ref.current) ref.current.muted = true
    release.current?.()
    release.current = null
    setSound(false)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.muted = true
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { if (maySelfPlay()) el.play().catch(() => {}) } // low-power mode refuses; the play button stays
      else { el.pause(); mute() }
    }, { threshold: 0.5 })
    seen.observe(el)
    return () => { seen.disconnect(); mute() }
  }, [mute])

  const play = () => ref.current?.play().catch(() => {})
  const listen = () => {
    const el = ref.current
    if (!el) return
    release.current ??= hold()
    el.muted = false
    el.currentTime = 0
    setSound(true)
    play()
  }

  return (
    <figure className={`${styles.clip} rise`}>
      <div className={styles.frame} style={{ '--ratio': video.width / video.height } as CSSProperties}>
        <video
          ref={ref} src={video.src} poster={video.poster} width={video.width} height={video.height} preload="none" playsInline
          loop={!sound} controls={sound} aria-label={`${name}: ${video.caption ?? 'бичлэг'}`}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { mute(); if (maySelfPlay()) play() }}
        />
        {!playing && !sound && (
          <button type="button" className={styles.play} onClick={play} aria-label="Бичлэг тоглуулах">
            <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
          </button>
        )}
      </div>
      <figcaption className={styles.caption} data-quiet>
        <span>{video.caption}</span>
        {video.audio && (
          <button type="button" className="button quiet" onClick={sound ? mute : listen}>{sound ? 'Дууг хаах' : 'Дуутай үзэх'}</button>
        )}
      </figcaption>
    </figure>
  )
}
