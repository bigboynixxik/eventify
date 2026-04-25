import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { apiLogin, apiRegister } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from './Toast'

const INP = {
  width: '100%', border: '1.5px solid #E7E5E4', borderRadius: 10,
  padding: '11px 14px', fontFamily: 'var(--font-body)', fontSize: 14,
  color: '#292524', outline: 'none', background: '#FDFCFB',
  boxSizing: 'border-box', transition: 'border-color 150ms',
}

export default function AuthModal({ onClose }) {
  const { saveToken } = useAuth()
  const toast = useToast()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', name: '', login: '' })
  const [loading, setLoading] = useState(false)

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      toast('Заполните все поля', 'error')
      return
    }
    setLoading(true)
    try {
      let res
      if (mode === 'login') {
        res = await apiLogin(form.email, form.password)
      } else {
        if (!form.name || !form.login) { toast('Заполните все поля', 'error'); setLoading(false); return }
        res = await apiRegister(form.email, form.login, form.name, form.password)
      }
      await saveToken(res.data.access_token)
      toast('Добро пожаловать!', 'success')
      onClose()
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Ошибка авторизации'
      toast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(28,25,23,0.55)',
        backdropFilter: 'blur(4px)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 20, padding: 32, width: 400,
          boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
          display: 'flex', flexDirection: 'column', gap: 20,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 56, height: 56, borderRadius: 18,
            background: 'linear-gradient(135deg,#8B5CF6,#14B8A6)',
            marginBottom: 12, boxShadow: '0 8px 24px rgba(139,92,246,0.35)',
          }}>
            <Sparkles size={26} color="#fff" strokeWidth={2} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: '#1C1917', marginBottom: 4 }}>
            {mode === 'login' ? 'Войти в Eventify' : 'Создать аккаунт'}
          </h2>
          <p style={{ fontSize: 13, color: '#A8A29E', fontFamily: 'var(--font-body)' }}>
            {mode === 'login' ? 'Рады видеть тебя снова!' : 'Начни организовывать события'}
          </p>
        </div>

        <div style={{ display: 'flex', background: '#F5F5F4', borderRadius: 10, padding: 4 }}>
          {[{ id: 'login', label: 'Войти' }, { id: 'register', label: 'Регистрация' }].map(({ id, label }) => (
            <button key={id} onClick={() => setMode(id)} style={{
              flex: 1, padding: '8px', borderRadius: 8, border: 'none',
              fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600,
              background: mode === id ? '#fff' : 'transparent',
              color: mode === id ? '#1C1917' : '#A8A29E',
              boxShadow: mode === id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 150ms', cursor: 'pointer',
            }}>{label}</button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mode === 'register' && <>
            <input placeholder="Имя" value={form.name} onChange={e => upd('name', e.target.value)} style={INP} />
            <input placeholder="Логин" value={form.login} onChange={e => upd('login', e.target.value)} style={INP} />
          </>}
          <input placeholder="Email" type="email" value={form.email} onChange={e => upd('email', e.target.value)} style={INP} />
          <input
            placeholder="Пароль" type="password"
            value={form.password} onChange={e => upd('password', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            style={INP}
          />
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', padding: 13,
          background: loading ? '#A78BFA' : 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
          color: '#fff', border: 'none', borderRadius: 10,
          fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 15, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(139,92,246,0.40)',
          transition: 'background 150ms',
        }}>
          {loading ? 'Загрузка…' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>
      </div>
    </div>
  )
}
