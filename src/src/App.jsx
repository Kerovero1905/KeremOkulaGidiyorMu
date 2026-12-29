
import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  GraduationCap, LayoutDashboard, CalendarDays,
  Flame, Trophy, Target, Settings, TrendingUp,
  CheckCircle2, XCircle, Users, Clock
} from 'lucide-react';

const initialHistory = [
  { date: '23 Aralık', result: 'Gitti' },
  { date: '24 Aralık', result: 'Gitmedi' },
  { date: '25 Aralık', result: 'Gitmedi' },
  { date: '26 Aralık', result: 'Gitti' },
  { date: '29 Aralık', result: 'Gitmedi' },
];

const friends = [
  { name: 'Mert', correct: 14, total: 18 },
  { name: 'Ahmet', correct: 12, total: 17 },
  { name: 'Ege', correct: 9, total: 15 },
  { name: 'Can', correct: 7, total: 12 },
];

const navItems = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'heat', label: 'Isı Haritası', icon: CalendarDays },
  { id: 'history', label: 'Geçmiş', icon: Clock },
  { id: 'streak', label: 'Rekorlar', icon: Flame },
  { id: 'leaderboard', label: 'Arkadaşlar Ligi', icon: Trophy },
  { id: 'accuracy', label: 'Tahmin Başarısı', icon: Target },
  { id: 'admin', label: 'Yönetici', icon: Settings },
];

function App() {
  const [tab, setTab] = useState('overview');
  const [history, setHistory] = useState(initialHistory);
  const [goOdds, setGoOdds] = useState('1.40');
  const [stayOdds, setStayOdds] = useState('2.50');
  const [goPercent, setGoPercent] = useState(40);
  const [prediction, setPrediction] = useState('Gitmeyecek');
  const [amount, setAmount] = useState(100);
  const [nickname, setNickname] = useState('');
  const [message, setMessage] = useState('');

  const went = history.filter(x => x.result === 'Gitti').length;
  const absent = history.length - went;
  const attendance = history.length
    ? Math.round(went / history.length * 100)
    : 0;

  const stats = [
    { label: 'Toplam gün', value: history.length, color: 'text-white', icon: CalendarDays },
    { label: 'Okula gitti', value: went, color: 'text-green-400', icon: CheckCircle2 },
    { label: 'Gitmedi', value: absent, color: 'text-red-400', icon: XCircle },
    { label: 'Devam oranı', value: `%${attendance}`, color: 'text-blue-400', icon: TrendingUp },
  ];

  const chartData = [
    { name: 'Gitti', value: went },
    { name: 'Gitmedi', value: absent },
  ];

  const weeklyData = history.slice(-7).map((item, i) => ({
    name: item.date.slice(0, 3),
    gitti: item.result === 'Gitti' ? 1 : 0,
    gitmedi: item.result === 'Gitmedi' ? 1 : 0,
  }));

  const addResult = (result) => {
    setHistory(prev => [
      ...prev,
      { date: new Date().toLocaleDateString('tr-TR'), result }
    ]);
    setMessage('Günlük sonuç demo ekranına eklendi.');
  };

  const submitPrediction = () => {
    if (!nickname.trim()) {
      setMessage('Lütfen bir takma ad yaz.');
      return;
    }
    if (amount < 20 || amount > 1000) {
      setMessage('Miktar 20 ile 1.000 sanal TL arasında olmalı.');
      return;
    }
    setMessage(`${nickname}: ${prediction} tahmini demo olarak hazırlandı.`);
  };

  const pageTitle = navItems.find(x => x.id === tab)?.label;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><GraduationCap size={27}/></div>
          <div>
            <h2>KeremOkula</h2>
            <span>GidiyorMu?</span>
          </div>
        </div>

        <div className="menu-title">MENÜ</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${tab === item.id ? 'active' : ''}`}
                onClick={() => { setTab(item.id); setMessage(''); }}
              >
                <Icon size={19}/>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="demo-badge">● DEMO SÜRÜMÜ</div>
          <p>Kerem'in okul macerası.</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">OKUL İSTATİSTİK MERKEZİ</div>
            <h1>{pageTitle}</h1>
          </div>
          <div className="avatar">K</div>
        </header>

        <section className="hero">
          <div>
            <div className="hero-label">GÜNÜN SORUSU</div>
            <h2>Kerem bugün okula<br/>gidiyor mu?</h2>
            <p>Tahminler başlasın! 🎓</p>
          </div>
          <div className="hero-icon">🎓</div>
        </section>

        {message && <div className="notice">{message}</div>}

        {tab === 'overview' && (
          <>
            <div className="section-heading">
              <h2>Genel istatistikler</h2>
              <span>Örnek kayıtlar</span>
            </div>

            <div className="stats-grid">
              {stats.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div className="stat-card" key={i}>
                    <div className="stat-top">
                      <span>{s.label}</span>
                      <Icon size={20}/>
                    </div>
                    <strong className={s.color}>{s.value}</strong>
                  </div>
                );
              })}
            </div>

            <div className="content-grid">
              <div className="panel">
                <h3>Okul durumu dağılımı</h3>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} dataKey="value"
                        nameKey="name" innerRadius={65} outerRadius={95}
                        paddingAngle={5}>
                        <Cell fill="#22c55e"/>
                        <Cell fill="#ef4444"/>
                      </Pie>
                      <Tooltip/>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="chart-center">
                    <strong>%{attendance}</strong>
                    <span>Devam oranı</span>
                  </div>
                </div>
                <div className="legend">
                  <span><i className="green-dot"/> Gitti ({went})</span>
                  <span><i className="red-dot"/> Gitmedi ({absent})</span>
                </div>
              </div>

              <div className="panel">
                <h3>Son günler</h3>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <XAxis dataKey="name" stroke="#858b99"/>
                      <YAxis hide allowDecimals={false}/>
                      <Tooltip/>
                      <Bar dataKey="gitti" fill="#22c55e" radius={[5,5,0,0]}/>
                      <Bar dataKey="gitmedi" fill="#ef4444" radius={[5,5,0,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'heat' && (
          <div className="panel">
            <h2>🔥 Gitmeme sıcaklık haritası</h2>
            <p className="muted">Yeşil: okula gitti · Kırmızı: gitmedi</p>
            <div className="heat-grid">
              {Array.from({ length: 35 }, (_, i) => {
                const item = history[i % Math.max(history.length, 1)];
                const result = item?.result || 'Bilinmiyor';
                return (
                  <div key={i}
                    className={`heat-cell ${result === 'Gitti' ? 'went' : result === 'Gitmedi' ? 'absent' : 'unknown'}`}
                    title={result}>
                    {i + 1}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="panel">
            <h2>📅 Günlük geçmiş</h2>
            {history.slice().reverse().map((item, i) => (
              <div className="history-row" key={i}>
                <span>{item.date}</span>
                <strong className={item.result === 'Gitti' ? 'green-text' : 'red-text'}>
                  {item.result}
                </strong>
              </div>
            ))}
          </div>
        )}

        {tab === 'streak' && (
          <div className="stats-grid">
            <div className="stat-card">
              <span>En uzun gitmeme serisi</span>
              <strong className="text-red-400">5 gün</strong>
            </div>
            <div className="stat-card">
              <span>En uzun gitme serisi</span>
              <strong className="text-green-400">3 gün</strong>
            </div>
            <div className="stat-card">
              <span>Toplam kayıt</span>
              <strong>{history.length}</strong>
            </div>
          </div>
        )}

        {tab === 'leaderboard' && (
          <div className="panel">
            <h2>🏆 Arkadaşlar ligi</h2>
            {friends.slice().sort((a,b) =>
              b.correct / b.total - a.correct / a.total
            ).map((friend, i) => (
              <div className="friend-row" key={friend.name}>
                <div className="rank">{i + 1}</div>
                <div className="friend-info">
                  <strong>{friend.name}</strong>
                  <span>{friend.correct}/{friend.total} doğru tahmin</span>
                </div>
                <strong className="green-text">
                  %{Math.round(friend.correct / friend.total * 100)}
                </strong>
              </div>
            ))}
          </div>
        )}

        {tab === 'accuracy' && (
          <div className="panel">
            <h2>🎯 Tahmin başarı analizi</h2>
            <p className="muted">Örnek arkadaş istatistikleri</p>
            {friends.map(friend => (
              <div className="accuracy-row" key={friend.name}>
                <div className="accuracy-label">
                  <strong>{friend.name}</strong>
                  <span>%{Math.round(friend.correct / friend.total * 100)}</span>
                </div>
                <div className="progress">
                  <div style={{
                    width: `${friend.correct / friend.total * 100}%`
                  }}/>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'admin' && (
          <div className="panel admin-panel">
            <h2>👑 Yönetici paneli</h2>
            <div className="warning">
              Bu ekran şimdilik demo. Gerçek yönetici yetkisi henüz kurulmadı.
            </div>
            <label>Gidecek oranı</label>
            <input value={goOdds} onChange={e => setGoOdds(e.target.value)}/>
            <label>Gitmeyecek oranı</label>
            <input value={stayOdds} onChange={e => setStayOdds(e.target.value)}/>
            <label>Günlük okul sonucu</label>
            <div className="admin-buttons">
              <button onClick={() => addResult('Gitti')}>Gitti</button>
              <button onClick={() => addResult('Gitmedi')}>Gitmedi</button>
            </div>
            <p className="muted">Sonuçlar şu an yalnızca bu oturumda tutulur.</p>
          </div>
        )}

        <section className="panel prediction-panel">
          <h2>🎯 Tahminini oluştur</h2>
          <p className="muted">Sanal TL · Gerçek para kullanılmaz.</p>

          <label>Takma adın</label>
          <input value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="Örn. Mert"/>

          <label>Tahminin</label>
          <div className="choice-grid">
            <button className={prediction === 'Gidecek' ? 'selected-go' : ''}
              onClick={() => setPrediction('Gidecek')}>
              ✓ Gidecek · {goOdds}x
            </button>
            <button className={prediction === 'Gitmeyecek' ? 'selected-stay' : ''}
              onClick={() => setPrediction('Gitmeyecek')}>
              ✕ Gitmeyecek · {stayOdds}x
            </button>
          </div>

          <label>Sanal miktar: {amount} TL</label>
          <input type="range" min="20" max="1000" step="20"
            value={amount} onChange={e => setAmount(Number(e.target.value))}/>

          <button className="primary-button" onClick={submitPrediction}>
            Tahminimi kaydet
          </button>
        </section>

        <footer>
          KeremOkulaGidiyorMu © 2026 · Tamamen eğlence amaçlı sanal TL sistemi.
        </footer>
      </main>
    </div>
  );
}

export default App;
