import { useState } from 'react'
import useSWR from 'swr'
import { api, formatCoins, formatDay, todayIstanbul } from '../lib/api.js'

function ClaimAdmin({ refresh }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      await api.claimAdmin(code.trim())
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="card narrow">
      <h1 className="h2">Yönetici girişi</h1>
      <p className="muted">Yönetici kodunu girerek bu hesaba oran ve sonuç girme yetkisi ver.</p>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Yönetici kodu</span>
          <input value={code} onChange={(e) => setCode(e.target.value)} type="password" required />
        </label>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn primary">Yetkiyi al</button>
      </form>
    </section>
  )
}

function DayForm({ onSaved }) {
  const [day, setDay] = useState(todayIstanbul())
  const [go, setGo] = useState('1.80')
  const [stay, setStay] = useState('2.10')
  const [open, setOpen] = useState(true)
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState({ type: '', text: '' })

  async function submit(e) {
    e.preventDefault()
    setMsg({ type: '', text: '' })
    try {
      await api.upsertDay({ day, go: Number(go), stay: Number(stay), open, note })
      setMsg({ type: 'ok', text: 'Kaydedildi.' })
      onSaved()
    } catch (err) {
      setMsg({ type: 'err', text: err.message })
    }
  }

  return (
    <section className="card">
      <h2 className="h3">Gün ve çarpan gir</h2>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Tarih</span>
          <input type="date" value={day} onChange={(e) => setDay(e.target.value)} required />
        </label>
        <div className="row">
          <label className="field grow">
            <span>Gidecek oranı</span>
            <input type="number" step="0.01" min="1.01" max="100" value={go} onChange={(e) => setGo(e.target.value)} required />
          </label>
          <label className="field grow">
            <span>Gitmeyecek oranı</span>
            <input type="number" step="0.01" min="1.01" max="100" value={stay} onChange={(e) => setStay(e.target.value)} required />
          </label>
        </div>
        <label className="field">
          <span>Not (isteğe bağlı)</span>
          <input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="ör. Bugün matematik sınavı var" />
        </label>
        <label className="check">
          <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />
          <span>Bahisler açık</span>
        </label>
        {msg.text && <p className={msg.type === 'ok' ? 'ok' : 'alert'}>{msg.text}</p>}
        <button className="btn primary">Kaydet</button>
      </form>
    </section>
  )
}

function DayRow({ d, onChanged }) {
  const [error, setError] = useState('')

  async function settle(result) {
    const label = result === 'gitti' ? 'GİTTİ' : 'GİTMEDİ'
    if (!window.confirm(`${formatDay(d.day)} için sonuç: ${label}. Ödemeler yapılacak, geri alınamaz. Emin misin?`)) return
    setError('')
    try {
      await api.setResult(d.day, result)
      onChanged()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove() {
    const extra = d.result ? 'Bakiyeler değişmeyecek.' : 'Sonuç girilmediği için jetonlar iade edilecek.'
    if (!window.confirm(`${formatDay(d.day)} kaydı silinecek. ${extra} Geri alınamaz. Emin misin?`)) return
    setError('')
    try {
      await api.deleteDay(d.day)
      onChanged()
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggleOpen() {
    try {
      await api.upsertDay({ day: d.day, go: d.go_odds, stay: d.stay_odds, open: !d.is_open, note: d.note })
      onChanged()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <li className="admin-row">
      <div className="grow">
        <strong>{formatDay(d.day)}</strong>
        <p className="muted small">
          Gidecek {Number(d.go_odds).toFixed(2)} ({formatCoins(d.go_total)}) · Gitmeyecek {Number(d.stay_odds).toFixed(2)} (
          {formatCoins(d.stay_total)}) · {d.bet_count} bahis
        </p>
        {error && <p className="alert small">{error}</p>}
      </div>
      {d.result ? (
        <span className={d.result === 'gitti' ? 'pill went' : 'pill stayed'}>{d.result === 'gitti' ? 'Gitti' : 'Gitmedi'}</span>
      ) : (
        <div className="row">
          <button className="btn small" onClick={toggleOpen}>
            {d.is_open ? 'Kapat' : 'Aç'}
          </button>
          <button className="btn small go" onClick={() => settle('gitti')}>
            Gitti
          </button>
          <button className="btn small stay" onClick={() => settle('gitmedi')}>
            Gitmedi
          </button>
        </div>
      )}
      {d.day < todayIstanbul() && (
        <button className="btn small" onClick={remove}>
          Sil
        </button>
      )}
    </li>
  )
}

export default function AdminPanel({ me, refresh }) {
  const { data: days, error, mutate } = useSWR(me.is_admin ? 'admin-days' : null, () => api.adminDays())

  if (!me.is_admin) return <ClaimAdmin refresh={refresh} />

  const reload = () => {
    mutate()
    refresh()
  }

  return (
    <div className="grid">
      <DayForm onSaved={reload} />
      <section className="card">
        <h2 className="h3">Günler ve sonuçlar</h2>
        {error && <p className="alert">{error.message}</p>}
        {!days ? (
          <p className="muted">Yükleniyor...</p>
        ) : days.length === 0 ? (
          <p className="muted">Henüz gün eklenmedi.</p>
        ) : (
          <ul className="list">
            {days.map((d) => (
              <DayRow key={d.id} d={d} onChanged={reload} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
