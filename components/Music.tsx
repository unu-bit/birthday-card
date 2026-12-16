'use client'

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import styles from './Music.module.css'

type Music = {
  playing: boolean
  available: boolean
  start: () => void
  toggle: () => void
  /** Silences the music while a video plays with sound. Call the returned function to let it back in. */
  hold: () => () => void
}

const MusicContext = createContext<Music | null>(null)

export const useMusic = () => {
  const music = use(MusicContext)
  if (!music) throw new Error('useMusic must be used inside MusicProvider')
  return music
}

export const MusicProvider = ({ src, children }: { src: string | null; children: ReactNode }) => {
  const audio = useRef<HTMLAudioElement>(null)
  const wanted = useRef(false)
  const holds = useRef(0)
  const [playing, setPlaying] = useState(false)

  const sync = useCallback(() => {
    const el = audio.current
    if (!el) return
    if (wanted.current && holds.current === 0 && !document.hidden) {
      el.play().catch(() => { wanted.current = false }) // the browser refused; the button can start it again
    } else el.pause()
  }, [])

  useEffect(() => {
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [sync])

  const value = useMemo<Music>(() => ({
    playing,
    available: src !== null,
    start: () => { wanted.current = true; sync() },
    toggle: () => { wanted.current = !playing; sync() },
    hold: () => {
      let held = true
      holds.current += 1
      sync()
      return () => {
        if (!held) return
        held = false
        holds.current -= 1
        sync()
      }
    },
  }), [playing, src, sync])

  return (
    <MusicContext value={value}>
      {children}
      {src && <audio ref={audio} src={src} loop preload="auto" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />}
    </MusicContext>
  )
}

export const MusicButton = () => {
  const { playing, available, toggle } = useMusic()
  if (!available) return null
  return (
    <button type="button" className={styles.button} data-playing={playing} aria-label={playing ? 'Хөгжим зогсоох' : 'Хөгжим тоглуулах'} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinejoin="round" />
        <circle cx="6.500" cy="18" r="2.800" fill="currentColor" /><circle cx="16.500" cy="16" r="2.800" fill="currentColor" />
        {!playing && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />}
      </svg>
    </button>
  )
}
