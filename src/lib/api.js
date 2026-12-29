import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.NEXT_PUBLIC_SUPABASE_URL
const key =
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(url, key, { auth: { persistSession: false } })

const TOKEN_KEY = 'kogm_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

async function rpc(name, params = {}) {
  const { data, error } = await supabase.rpc(name, params)
  if (error) throw new Error(error.message || 'Beklenmeyen bir hata oluştu.')
  return data
}

const withToken = (name, params = {}) => rpc(name, { p_token: getToken(), ...params })

export const api = {
  join: (username, pin) => rpc('join_game', { p_username: username, p_pin: pin }),
  logout: () => withToken('logout'),
  dashboard: () => withToken('get_dashboard'),
  placeBet: (choice, amount) => withToken('place_bet', { p_choice: choice, p_amount: amount }),
  history: () => withToken('get_history'),
  dayBets: (day) => withToken('get_day_bets', { p_day: day }),
  deleteDay: (day) => withToken('admin_delete_day', { p_day: day }),
  claimAdmin: (code) => withToken('claim_admin', { p_code: code }),
  adminDays: () => withToken('admin_list_days'),
  upsertDay: ({ day, go, stay, open, note }) =>
    withToken('admin_upsert_day', { p_day: day, p_go: go, p_stay: stay, p_open: open, p_note: note }),
  setResult: (day, result) => withToken('admin_set_result', { p_day: day, p_result: result }),
}

export const todayIstanbul = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date())

export const formatDay = (d) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'short' })

export const formatCoins = (n) => Number(n ?? 0).toLocaleString('tr-TR')
