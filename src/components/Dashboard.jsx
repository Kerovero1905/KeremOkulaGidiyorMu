import { useState } from 'react'
import useSWR from 'swr'
import { api, formatCoins, formatDay } from '../lib/api.js'

const CHOICE_LABEL = { gidecek: 'Gidecek', gitmeyecek: 'Gitmeyecek' }
const RESULT_LABEL = { gitti: 'Gitti', gitmedi: 'Gitmedi' }

function TodayCard({ today, myBet, balance, refresh }) {
  const [choice, setChoice] = useState(null)
  const [amount, setAmount] = useState(100)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!today) {
    return (
      <section className="card today">
        <p className="eyebrow">Bugün</p>
        <h2 className="h2">Henüz oran girilmedi</h2>
        <p className="muted">Yönetici bugünün çarpanlarını girdiğinde burada bahis yapabileceksin.</p>
      </section>
    )
  }

  const closed = !today.is_open || today.result
  const odds = choice === 'gidecek' ? today.go_odds : choice === 'gitmeyecek' ? today.stay_odds : null

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.placeBet(choice, Number(amount))
      setChoice(null)
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card today">
      <div className="row-between">
        <p className="eyebrow">{formatDay(today.day)}</p>
        <span className={closed ? 'pill' : 'pill live'}>{today.result ? 'Sonuçlandı' : closed ? 'Kapalı' : 'Açık'}</span>
      </div>
      <h2 className="h2">Kerem bugün okula gidecek mi?</h2>
      {today.note && <p className="muted">{today.note}</p>}

      <div className="odds-grid">
        {['gidecek', 'gitmeyecek'].map((c) => {
          const o = c === 'gidecek' ? today.go_odds : today.stay_odds
          const selected = choice === c || myBet?.choice === c
          return (
            <button
              key={c}
              type="button"
              className={selected ? 'odd selected' : 'odd'}
              disabled={closed || !!myBet}
              onClick={() => setChoice(c)}
              aria-pressed={selected}
            >
              <span className="odd-label">{CHOICE_LABEL[c]}</span>
              <span className="odd-value">{Number(o).toFixed(2)}</span>
            </button>
          )
        })}
      </div>

      {today.result && (
        <p className="result-line">
          Sonuç: <strong>{RESULT_LABEL[today.result]}</strong>
        </p>
      )}

      {myBet ? (
        <p className="bet-line">
          Bahsin: <strong>{CHOICE_LABEL[myBet.choice]}</strong> · {formatCoins(myBet.amount)} jeton ×{' '}
          {Number(myBet.odds).toFixed(2)}
          {myBet.payout != null && (
            <span className={myBet.payout > 0 ? 'win' : 'lose'}>
              {' '}
              → {myBet.payout > 0 ? `+${formatCoins(myBet.payout)}` : 'kaybettin'}
            </span>
          )}
        </p>
      ) : (
        !closed &&
        choice && (
          <form className="bet-form" onSubmit={submit}>
            <label className="field grow">
              <span>Miktar (bakiye {formatCoins(balance)})</span>
              <input
                type="number"
                min={10}
                max={balance}
                step={10}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </label>
            <p className="muted small">
              Olası kazanç: <strong>{formatCoins(Math.floor(Number(amount || 0) * Number(odds)))}</strong>
            </p>
            <button className="btn primary" disabled={busy}>
              {busy ? 'Gönderiliyor...' : 'Bahsi onayla'}
            </button>
          </form>
        )
      )}
      {error && <p className="alert" role="alert">{error}</p>}
    </section>
  )
}

function DayBets({ day }) {
  const { data: bets, error } = useSWR(['day-bets', day], () => api.dayBets(day), { refreshInterval: 15000 })

  if (error) return <p className="alert">{error.message}</p>
  if (!bets) return <p className="muted">Yükleniyor...</p>
  if (bets.length === 0) return <p className="muted">Bu güne bahis yapılmadı.</p>

  return (
    <ul className="list">
      {bets.map((b) => (
        <li key={b.username} className="list-row">
          <span className="grow">{b.username}</span>
          <span className="muted small">
            {CHOICE_LABEL[b.choice]} · {formatCoins(b.amount)} jeton ×{Number(b.odds).toFixed(2)}
          </span>
          <strong className={b.payout == null ? '' : b.payout > 0 ? 'win' : 'lose'}>
            {b.payout == null ? 'bekliyor' : b.payout > 0 ? `+${formatCoins(b.payout)}` : `-${formatCoins(b.amount)}`}
          </strong>
        </li>
      ))}
    </ul>
  )
}

function Stats({ days }) {
  const total = days.length
  const went = days.filter((d) => d.result === 'gitti').length
  const last = days[0]?.result
  const firstOther = days.findIndex((d) => d.result !== last)
  const streak = firstOther === -1 ? total : firstOther

  return (
    <section className="card wide">
      <h2 className="h3">Kerem istatistikleri</h2>
      <dl className="stats">
        <div>
          <dt>Gitti</dt>
          <dd>{went} gün</dd>
        </div>
        <div>
          <dt>Gitmedi</dt>
          <dd>{total - went} gün</dd>
        </div>
        <div>
          <dt>Gitme yüzdesi</dt>
          <dd>{total ? `%${Math.round((went / total) * 100)}` : '-'}</dd>
        </div>
      </dl>
      {total > 0 && (
        <p className="muted">
          Son seri: {streak} kayıtlı gündür {last === 'gitti' ? 'gidiyor' : 'gitmiyor'}.
        </p>
      )}
    </section>
  )
}

export default function Dashboard({ data, refresh }) {
  const { me, today, my_bet_today, my_bets, leaderboard } = data
  const [openDay, setOpenDay] = useState(null)
  const { data: allDays } = useSWR('history', () => api.history(), { refreshInterval: 15000 })
  const pastDays = allDays ?? []
  const wentCount = pastDays.filter((h) => h.result === 'gitti').length
  const settled = my_bets.filter((b) => b.payout != null)
  const won = settled.filter((b) => b.payout > 0).length

  return (
    <div className="grid">
      <section className="card hello">
        <p className="eyebrow">Hoş geldin</p>
        <h1 className="h1">{me.username}</h1>
        <dl className="stats">
          <div>
            <dt>Bakiye</dt>
            <dd>{formatCoins(me.balance)}</dd>
          </div>
          <div>
            <dt>Kazanma</dt>
            <dd>{settled.length ? `${won}/${settled.length}` : '-'}</dd>
          </div>
          <div>
            <dt>Kerem gitti</dt>
            <dd>{pastDays.length ? `${wentCount}/${pastDays.length}` : '-'}</dd>
          </div>
        </dl>
      </section>

      <TodayCard today={today} myBet={my_bet_today} balance={me.balance} refresh={refresh} />

      {today && (
        <section className="card wide">
          <h2 className="h3">Bugün kim ne oynadı?</h2>
          <DayBets day={today.day} />
        </section>
      )}

      <section className="card">
        <h2 className="h3">Sıralama</h2>
        <ol className="list">
          {leaderboard.map((p, i) => (
            <li key={p.username} className={p.username === me.username ? 'list-row me' : 'list-row'}>
              <span className="rank">{i + 1}</span>
              <span className="grow">{p.username}</span>
              <span className="muted small">
                {p.won}/{p.settled}
              </span>
              <strong>{formatCoins(p.balance)}</strong>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2 className="h3">Bahislerim</h2>
        {my_bets.length === 0 ? (
          <p className="muted">Henüz bahis yapmadın.</p>
        ) : (
          <ul className="list">
            {my_bets.map((b) => (
              <li key={b.day} className="list-row">
                <span className="grow">{formatDay(b.day)}</span>
                <span className="muted small">
                  {CHOICE_LABEL[b.choice]} ×{Number(b.odds).toFixed(2)}
                </span>
                <strong className={b.payout == null ? '' : b.payout > 0 ? 'win' : 'lose'}>
                  {b.payout == null ? `${formatCoins(b.amount)} bekliyor` : b.payout > 0 ? `+${formatCoins(b.payout)}` : `-${formatCoins(b.amount)}`}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Stats days={pastDays} />

      <section className="card wide">
        <h2 className="h3">Geçmiş günler</h2>
        <p className="muted small">Kimin ne oynadığını görmek için bir güne bas.</p>
        {pastDays.length === 0 ? (
          <p className="muted">Henüz sonuçlanmış gün yok.</p>
        ) : (
          <div className="history">
            {pastDays.map((h) => (
              <button
                key={h.day}
                type="button"
                className={`chip chip-button ${h.result === 'gitti' ? 'went' : 'stayed'}${openDay === h.day ? ' open' : ''}`}
                onClick={() => setOpenDay(openDay === h.day ? null : h.day)}
                aria-expanded={openDay === h.day}
              >
                <span className="small">{formatDay(h.day)}</span>
                <strong>{RESULT_LABEL[h.result]}</strong>
                <span className="small muted">
                  {Number(h.go_odds).toFixed(2)} / {Number(h.stay_odds).toFixed(2)}
                </span>
              </button>
            ))}
          </div>
        )}
        {openDay && pastDays.some((h) => h.day === openDay) && (
          <>
            <h3 className="h3">{formatDay(openDay)}</h3>
            <DayBets day={openDay} />
          </>
        )}
      </section>
    </div>
  )
}
