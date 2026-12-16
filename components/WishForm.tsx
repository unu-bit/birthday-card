'use client'

import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { sendWish, type WishState } from '@/app/actions'
import styles from './Forms.module.css'

const MAX_SIDE = 1400
const MAX_BYTES = 800_000 // Server Actions accept 1 MB in total

// Shrinks the photo on the phone. Redrawing it also drops the location data.
const shrink = async (file: File) => {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('no canvas')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.82, 0.7, 0.55, 0.4]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
      if (blob && blob.size <= MAX_BYTES) return blob
    }
    throw new Error('too large')
  } finally {
    URL.revokeObjectURL(url)
  }
}

type Picked = { blob: Blob; preview: string }

export const WishForm = ({ photosOn }: { photosOn: boolean }) => {
  const form = useRef<HTMLFormElement>(null)
  const [photo, setPhoto] = useState<Picked | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [preparing, setPreparing] = useState(false)
  const [state, send, pending] = useActionState(async (previous: WishState, data: FormData) => {
    const next = await sendWish(previous, data).catch((): WishState => ({ errors: { form: 'Илгээж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.' } }))
    if (next.sent) { form.current?.reset(); setPhoto(null) }
    return next
  }, {})
  const { errors } = state

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview) }, [photo])
  useEffect(() => { if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus() }, [state])

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setPhotoError('')
    setPreparing(true)
    try {
      const blob = await shrink(file)
      setPhoto({ blob, preview: URL.createObjectURL(blob) })
    } catch {
      setPhoto(null)
      setPhotoError('Энэ зургийг нээж чадсангүй. Өөр зураг сонгоно уу.')
    } finally {
      setPreparing(false)
      input.value = ''
    }
  }

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (photo) data.set('photo', photo.blob, 'photo.jpg')
    startTransition(() => send(data))
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className={styles.form}>
      <label className="field">Таны нэр
        <input name="name" autoComplete="name" maxLength={60} aria-invalid={Boolean(errors?.name)} aria-describedby="wish-name" />
        <span id="wish-name" className="error">{errors?.name}</span>
      </label>
      <label className="field">Ерөөл
        <textarea name="message" maxLength={500} rows={4} aria-invalid={Boolean(errors?.message)} aria-describedby="wish-message" />
        <span id="wish-message" className="error">{errors?.message}</span>
      </label>
      {photosOn && (
        <div className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview that never reaches the network */}
          {photo && <img src={photo.preview} alt="Таны сонгосон зураг" />}
          <label className="button quiet">
            {preparing ? 'Бэлдэж байна…' : photo ? 'Зураг солих' : 'Зураг нэмэх'}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={preparing} />
          </label>
          {photo && <button type="button" className="button quiet" onClick={() => setPhoto(null)}>Хасах</button>}
          <p className="error" role="alert">{photoError || errors?.photo}</p>
        </div>
      )}
      <button type="submit" className="button" disabled={pending || preparing}>{pending ? 'Илгээж байна…' : 'Ерөөл илгээх'}</button>
      <p role="status">{!pending && state.sent && `Баярлалаа, ${state.sent}! Ерөөл тань доор нэмэгдлээ.`}</p>
      <p className="error" role="alert">{errors?.form}</p>
    </form>
  )
}
