import { useState } from 'react'

export default function LoginPage({ onLogin, error, loading }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    await onLogin(email, password)
    setPassword('')
  }

  return (
    <div style={{ maxWidth: 420, margin: '40px auto', textAlign: 'left' }}>
      <h1>MomTools Hub</h1>
      <p>Inicia sesión para continuar.</p>

      <form onSubmit={onSubmit}>
        <div style={{ display: 'grid', gap: 8 }}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              style={{ width: '100%', padding: 10, marginTop: 4 }}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              style={{ width: '100%', padding: 10, marginTop: 4 }}
            />
          </label>

          {error ? <p style={{ color: 'crimson' }}>{error}</p> : null}

          <button type="submit" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </div>
      </form>
    </div>
  )
}
