'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import body from '@/public/art/bunny-body.webp'
import bow from '@/public/art/bunny-bow.webp'
import ear from '@/public/art/bunny-ear.webp'
import foot from '@/public/art/bunny-foot.webp'
import paw from '@/public/art/bunny-paw.webp'
import { Art } from './Art'
import styles from './Bunny.module.css'

gsap.registerPlugin(useGSAP)

const MARGIN = 12
const MUSIC_BUTTON = 74
const HOP = 0.2

// The bunny from the video. It peeks through the toono, then hops across the screen as a progress bar for the page.
export const Bunny = ({ released }: { released: boolean }) => {
  const root = useRef<HTMLDivElement>(null)

  useGSAP((_, contextSafe) => {
    const el = root.current
    if (!el || !contextSafe) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const track = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
      return MARGIN + p * (innerWidth - el.offsetWidth - MARGIN - MUSIC_BUTTON)
    }
    const eye = innerHeight * 0.42
    const hole = Math.max(innerHeight * 1.18, innerWidth * 1.12) * 0.3 // same sums as --eye and --hole in globals.css
    const floor = innerHeight - el.offsetHeight - 10

    if (!released) {
      gsap.set(el, { autoAlpha: still ? 0 : 1, x: innerWidth / 2 - el.offsetWidth * 0.2, y: eye + hole / 2 - el.offsetHeight * 0.74 - floor })
      if (!still) gsap.to(el, { y: '-=7', duration: 0.9, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      return
    }
    if (still) return
    gsap.killTweensOf(el)

    const parts = [styles.hop, styles.ear, styles.foot, styles.paw].map((c) => `.${c}`).join(', ')
    const hop = gsap.timeline({ repeat: -1, paused: true, defaults: { duration: HOP } })
      .to(`.${styles.hop}`, { y: -20, rotation: -7, scaleY: 1.05, ease: 'power2.out' }, 0)
      .to(`.${styles.foot}`, { rotation: 46, ease: 'power2.out' }, 0).to(`.${styles.paw}`, { rotation: -38, ease: 'power2.out' }, 0).to(`.${styles.ear}`, { rotation: -24, ease: 'sine.out' }, 0)
      .to(`.${styles.hop}`, { y: 0, rotation: 4, scaleY: 0.94, ease: 'power2.in' }, HOP)
      .to(`.${styles.foot}`, { rotation: -8, ease: 'power2.in' }, HOP).to(`.${styles.paw}`, { rotation: 12, ease: 'power2.in' }, HOP).to(`.${styles.ear}`, { rotation: 6, ease: 'sine.in' }, HOP)
    let settle: gsap.core.Tween | undefined
    const sit = () => {
      hop.pause()
      settle = gsap.to(parts, { rotation: 0, y: 0, scaleY: 1, duration: 0.25 })
    }
    const run = () => { settle?.kill(); hop.play() }

    let last = scrollY
    let idle = 0
    let moveX: ((x: number) => void) | undefined
    const follow = contextSafe(() => {
      if (!moveX) return
      const y = scrollY
      if (Math.abs(y - last) > 2) gsap.set(`.${styles.turn}`, { scaleX: y > last ? 1 : -1 })
      last = y
      moveX(track())
      run()
      clearTimeout(idle)
      idle = window.setTimeout(sit, 220)
    })

    // Out through the toono, up over the flower, down to the bottom of the screen.
    run()
    gsap.timeline({ onComplete: contextSafe(() => { moveX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power2.out' }); sit() }) })
      .to(el, { x: innerWidth * 0.62, y: eye * 0.55 - floor, duration: 0.8, ease: 'power2.out' }, 0.35)
      .to(el, { x: innerWidth + 40, y: eye - floor, duration: 0.6, ease: 'power1.in' })
      .set(el, { x: -el.offsetWidth - 20, y: -60 })
      .to(el, { x: track(), y: 0, duration: 0.9, ease: 'power2.out' })

    // Step aside for anything marked data-quiet that passes through the bottom strip.
    const quiet = new IntersectionObserver((entries) => {
      entries.forEach((e) => { (e.target as HTMLElement).dataset.near = String(e.isIntersecting) })
      const hide = document.querySelector('[data-quiet][data-near="true"]') !== null
      gsap.to(`.${styles.turn}`, { autoAlpha: hide ? 0 : 1, duration: 0.25 })
    }, { rootMargin: '-84% 0px 0px 0px' })
    document.querySelectorAll('[data-quiet]').forEach((node) => quiet.observe(node))

    addEventListener('scroll', follow, { passive: true })
    addEventListener('resize', follow, { passive: true })
    return () => {
      clearTimeout(idle)
      quiet.disconnect()
      removeEventListener('scroll', follow)
      removeEventListener('resize', follow)
    }
  }, { dependencies: [released], scope: root, revertOnUpdate: false })

  return (
    <div ref={root} className={styles.bunny} aria-hidden="true">
      <div className={styles.turn}>
        <div className={styles.hop}>
          <span className={`${styles.ear} ${styles.far}`}><Art src={ear} /></span>
          <span className={`${styles.paw} ${styles.far}`}><Art src={paw} /></span>
          <span className={styles.ear}><Art src={ear} /></span>
          <Art src={body} className={styles.body} eager />
          <span className={styles.bow}><Art src={bow} /></span>
          <span className={styles.foot}><Art src={foot} /></span>
          <span className={styles.paw}><Art src={paw} /></span>
        </div>
      </div>
    </div>
  )
}
