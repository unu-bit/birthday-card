'use client'

import { startTransition, useActionState, useEffect, useMemo, useRef, useState, useSyncExternalStore, type SubmitEvent } from 'react'
import { sendRsvp, type RsvpAnswer, type RsvpState } from '@/app/actions'
import styles from './Forms.module.css'

const KEY = 'birthday-rsvp'
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }
const subscribe = (changed: () => void) => {
  addEventListener('storage', changed)
  return () => removeEventListener('storage', changed)
}
// The guest's own answer, kept on their phone so they can see or change it later.
const useSavedAnswer = () => {
  const raw = useSyncExternalStore(subscribe, read, () => null)
  return useMemo<RsvpAnswer | null>(() => { try { return raw ? JSON.parse(raw) : null } catch { return null } }, [raw])
}

const Stepper = ({ label, name, min, initial }: { label: string; name: string; min: number; initial: number }) => {
  const [count, setCount] = useState(Math.max(min, initial))
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <span>{label}</span>
      <input type="hidden" name={name} value={count} />
      <button type="button" onClick={() => setCount(count - 1)} disabled={count <= min} aria-label={`${label}: хасах`}>−</button>
      <output aria-live="polite">{count}</output>
      <button type="button" onClick={() => setCount(count + 1)} disabled={count >= 20} aria-label={`${label}: нэмэх`}>+</button>
    </div>
  )
}

export const RsvpForm = () => {
  const saved = useSavedAnswer()
  const [editing, setEditing] = useState(false)
  const done = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const [state, send, pending] = useActionState(async (previous: RsvpState, data: FormData) => {
    const next = await sendRsvp(previous, data).catch((): RsvpState => ({ errors: { form: 'Илгээж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.' } }))
    if (next.sent) {
      try { localStorage.setItem(KEY, JSON.stringify(next.sent)) } catch { /* private mode: the answer still shows until reload */ }
      setEditing(false)
    }
    return next
  }, {})
  const answer = state.sent ?? saved
  const [attending, setAttending] = useState<'yes' | 'no' | null>(null)
  const { errors } = state

  useEffect(() => {
    if (state.sent) done.current?.focus()
    else if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])

  if (answer && !editing) {
    return (
      <div ref={done} tabIndex={-1} className={styles.done} role="status">
        <p className={styles.thanks}>{answer.attending ? `Баярлалаа, ${answer.name}! Уулзацгаая.` : `Баярлалаа, ${answer.name}. Дараа заавал уулзаарай.`}</p>
        <p>
          {answer.attending
            ? `Том хүн ${answer.adults}${answer.children ? `, хүүхэд ${answer.children}` : ''} ирнэ гэж тэмдэглэлээ.`
            : 'Ирж чадахгүй гэж тэмдэглэлээ.'}
          {state.updated && ' Өмнөх хариуг тань шинэчилсэн.'}
        </p>
        <button type="button" className="button quiet" onClick={() => { setAttending(answer.attending ? 'yes' : 'no'); setEditing(true) }}>Хариугаа засах</button>
      </div>
    )
  }

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault() // keeps what was typed if the server finds a mistake
    const data = new FormData(event.currentTarget)
    startTransition(() => send(data))
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className={styles.form}>
      <label className="field">Таны нэр
        <input name="name" autoComplete="name" maxLength={60} defaultValue={answer?.name} aria-invalid={Boolean(errors?.name)} aria-describedby="rsvp-name" />
        <span id="rsvp-name" className="error">{errors?.name}</span>
      </label>
      <label className="field">Утасны дугаар
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} defaultValue={answer?.phone} aria-invalid={Boolean(errors?.phone)} aria-describedby="rsvp-phone" />
        <span id="rsvp-phone" className="error">{errors?.phone}</span>
      </label>
      <fieldset className={styles.choices} aria-describedby="rsvp-attending">
        <legend>Ирэх үү?</legend>
        <label><input type="radio" name="attending" value="yes" checked={attending === 'yes'} onChange={() => setAttending('yes')} /><span>Ирнэ</span></label>
        <label><input type="radio" name="attending" value="no" checked={attending === 'no'} onChange={() => setAttending('no')} /><span>Ирж чадахгүй</span></label>
        <span id="rsvp-attending" className="error">{attending === null && errors?.attending}</span>
      </fieldset>
      {attending === 'yes' && (
        <div className={styles.counts}>
          <Stepper label="Том хүн" name="adults" min={1} initial={answer?.adults ?? 1} />
          <Stepper label="Хүүхэд" name="children" min={0} initial={answer?.children ?? 0} />
        </div>
      )}
      <button type="submit" className="button" disabled={pending}>{pending ? 'Илгээж байна…' : 'Хариу илгээх'}</button>
      <p className="error" role="alert">{errors?.form}</p>
    </form>
  )
}
