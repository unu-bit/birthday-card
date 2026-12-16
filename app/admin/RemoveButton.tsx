'use client'

import { remove } from './actions'

export const RemoveButton = ({ id, kind, name }: { id: string; kind: 'rsvp' | 'wish'; name: string }) => (
  <form action={remove} onSubmit={(event) => { if (!confirm(`${name}: бүрмөсөн устгах уу?`)) event.preventDefault() }}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="kind" value={kind} />
    <button className="button quiet" aria-label={`${name}: устгах`}>Устгах</button>
  </form>
)
