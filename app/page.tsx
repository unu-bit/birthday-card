import Image from 'next/image'
import { Suspense, type CSSProperties } from 'react'
import { Art } from '@/components/Art'
import { Carousel } from '@/components/Carousel'
import { Clip } from '@/components/Clip'
import { Countdown } from '@/components/Countdown'
import { Cutout } from '@/components/Cutout'
import { RsvpForm } from '@/components/RsvpForm'
import { Stage } from '@/components/Stage'
import { Wishes } from '@/components/Wishes'
import { WishForm } from '@/components/WishForm'
import { blobReady } from '@/lib/blob'
import { music, party, photos, portrait, title, videos, when } from '@/lib/party'
import bloom from '@/public/art/bloom.webp'
import cloud from '@/public/art/cloud.webp'
import flower from '@/public/art/flower.webp'
import ger from '@/public/art/ger.webp'
import heart from '@/public/art/heart.webp'
import hills from '@/public/art/hills.webp'
import styles from './page.module.css'

const googleCalendar = () => {
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')
  const query = new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: `${stamp(when.start)}/${stamp(when.end)}`, location: `${party.venue.name}, ${party.venue.address}`,
  })
  return `https://calendar.google.com/calendar/render?${query}`
}

export default function Page() {
  return (
    <Stage title={title} music={music}>
      <section className={styles.hero}>
        <Art src={cloud} className={`${styles.cloud} ${styles.cloudA}`} />
        <Art src={cloud} className={`${styles.cloud} ${styles.cloudB}`} />
        <div className={styles.name} style={{ '--letters': party.name.length } as CSSProperties}><h1><Cutout text={party.name} /></h1></div>
        <div className={styles.bloom}>
          <Art src={bloom} className={styles.petals} eager />
          <div className={styles.face}><Image src={portrait.src} alt={party.name} fill preload sizes="(min-width: 700px) 340px, 60vw" /></div>
        </div>
        <Art src={cloud} className={`${styles.cloud} ${styles.cloudC}`} />
        <Art src={heart} className={`${styles.heart} ${styles.heartA}`} />
        <Art src={heart} className={`${styles.heart} ${styles.heartB}`} />
        <div className={styles.facts}>
          <p className={styles.age}>{party.age} нас хүрлээ</p>
          <p>{when.month} сарын {when.day}, {when.weekday}, {when.time}</p>
          <p>{party.venue.name}</p>
        </div>
      </section>

      {videos.length > 0 && (
        <section className={`${styles.section} ${styles.high}`}>
          <h2>{videos.length > 1 ? 'Бичлэгүүд' : 'Видео урилга'}</h2>
          {videos.map((video) => <Clip key={video.id} video={video} name={party.name} />)}
        </section>
      )}

      <section className={`${styles.section} ${styles.middle}`}>
        <div className={`card rise ${styles.letter}`}>
          <h2>{party.letter.greeting}</h2>
          {party.letter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className={styles.sign}>{party.letter.sign}</p>
        </div>
      </section>

      {photos.length > 0 && (
        <section className={`${styles.section} ${styles.low}`}>
          <h2>Миний анхны жил</h2>
          <Carousel photos={photos} name={party.name} />
        </section>
      )}

      <section className={`${styles.section} ${styles.horizon}`}>
        <div className={`card rise ${styles.ticket}`}>
          <h2>Хэзээ</h2>
          <p className={styles.date}>{when.month} сарын {when.day}</p>
          <p className={styles.time}>{when.weekday}, {when.time}</p>
          <Countdown start={when.start} end={when.end} />
          <div className={styles.actions} data-quiet>
            <a className="button" href={googleCalendar()} target="_blank" rel="noopener noreferrer">Google календарьт нэмэх</a>
            <a className="button quiet" href="/calendar.ics">iPhone календарьт нэмэх</a>
          </div>
        </div>
        <div className={`card rise ${styles.ticket}`}>
          <h2>Хаана</h2>
          <p className={styles.venue}>{party.venue.name}</p>
          <p className={styles.address}>{party.venue.address}</p>
          <p className={styles.landmark}>{party.venue.landmark}</p>
          <div className={styles.actions} data-quiet>
            <a className="button" href={party.venue.mapUrl} target="_blank" rel="noopener noreferrer">Газрын зураг харах</a>
            {party.contact && <a className="button quiet" href={`tel:${party.contact}`}>Залгах: {party.contact}</a>}
          </div>
        </div>
        <div className={styles.land}>
          <Art src={hills} className={styles.hills} />
          <Art src={ger} className={styles.ger} />
        </div>
      </section>

      <section className={`${styles.section} ${styles.grass}`} data-quiet>
        <div className="card">
          <h2>Та ирэх үү?</h2>
          <RsvpForm />
        </div>
      </section>

      <section className={`${styles.section} ${styles.grass}`}>
        <Art src={flower} className={styles.flowerA} />
        <div className="card" data-quiet>
          <h2>Ерөөл үлдээх</h2>
          <WishForm photosOn={blobReady()} />
        </div>
        <Suspense fallback={null}><Wishes /></Suspense>
      </section>

      <section className={`${styles.section} ${styles.grass} ${styles.end}`}>
        <h2 className={styles.bye}><Cutout text="Уулзацгаая!" /></h2>
        <div className={styles.flowers}><Art src={flower} /><Art src={flower} /><Art src={flower} /></div>
      </section>
    </Stage>
  )
}
