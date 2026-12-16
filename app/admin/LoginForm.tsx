'use client'

import { useActionState } from 'react'
import { login } from './actions'

export const LoginForm = () => {
  const [state, action, pending] = useActionState(login, {})
  return (
    <form action={action}>
      <label className="field">Нууц үг
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <p className="error" role="alert">{state.error}</p>
      <button className="button" disabled={pending}>Нэвтрэх</button>
    </form>
  )
}
