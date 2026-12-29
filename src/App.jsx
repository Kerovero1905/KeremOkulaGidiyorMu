import { useState } from 'react'
import useSWR from 'swr'
import { LogOut, ShieldCheck, Home } from 'lucide-react'
import { api, getToken, clearToken } from './lib/api.js'
import JoinScreen from './components/JoinScreen.jsx'
import Dashboard from './components/Dashboard.jsx'
import AdminPanel from './components/AdminPanel.jsx'

export default function App() {
  const [token, setTokenState] = useState(getToken())
  const [view, setView] = useState('home')

  const { data, error, isLoading, mutate } = useSWR(token ? ['dashboard', token] : null, () => api.dashboard(), {
    refreshInterval: 15000,
    shouldRetryOnError: false,
  })

  if (!token || (error && /Oturum/.test(error.message))) {
    return (
      <JoinScreen
        onJoined={() => {
          setTokenState(getToken())
          setView('home')
        }}
      />
    )
  }

  async function handleLogout() {
    try {
      await api.logout()
    } catch {}
    clearToken()
    setTokenState(null)
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">K</span>
          <span className="brand-name">Kerem Okula Gidiyor Mu?</span>
        </div>
        <nav className="topnav" aria-label="Ana menü">
          <button className={view === 'home' ? 'tab active' : 'tab'} onClick={() => setView('home')}>
            <Home size={16} aria-hidden="true" /> Bahisler
          </button>
          <button className={view === 'admin' ? 'tab active' : 'tab'} onClick={() => setView('admin')}>
            <ShieldCheck size={16} aria-hidden="true" /> Yönetici
          </button>
          <button className="tab ghost" onClick={handleLogout} aria-label="Çıkış yap">
            <LogOut size={16} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <main className="content">
        {isLoading && !data && <p className="muted">Yükleniyor...</p>}
        {error && !/Oturum/.test(error.message) && <p className="alert">{error.message}</p>}
        {data && view === 'home' && <Dashboard data={data} refresh={mutate} />}
        {data && view === 'admin' && <AdminPanel me={data.me} refresh={mutate} />}
      </main>
    </div>
  )
}
