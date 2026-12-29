import { useState } from 'react'
import { api, setToken } from '../lib/api.js'

export default function JoinScreen({ onJoined }) {
  const [username, setUsername] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await api.join(username.trim(), pin)
      setToken(res.token)
      onJoined()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="join">
      <section className="join-card">
        <p className="eyebrow">Arkadaş grubu tahmin oyunu</p>
        <h1 className="join-title">Kerem bugün okula gidiyor mu?</h1>
        <p className="muted">
          Bir kullanıcı adı ve PIN seç, 1.000 jetonla başla. Aynı bilgilerle her cihazdan hesabına dönebilirsin.
        </p>

        <form onSubmit={submit} className="form">
          <label className="field">
            <span>Kullanıcı adı</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ör. ahmet_34"
              minLength={3}
              maxLength={20}
              autoComplete="username"
              required
            />
          </label>
          <label className="field">
            <span>PIN (4-6 rakam)</span>
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              type="password"
              placeholder="••••"
              minLength={4}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="btn primary" disabled={busy}>
            {busy ? 'Giriliyor...' : 'Oyuna gir'}
          </button>
        </form>
        <p className="fine">Kullanıcı adı yeniyse hesabın otomatik açılır. PIN&apos;ini unutma.</p>
      </section>
    </main>
  )
}
