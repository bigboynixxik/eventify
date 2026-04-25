import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import AuthModal from './AuthModal'
import CreateEventModal from './CreateEventModal'

export default function Navbar() {
  const { isAuth, currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const [showAuth, setShowAuth] = useState(false)
  const [showCreate, setShowCreate] = useState(false)

  return (
    <>
      <nav style={{
        background: 'rgba(253,252,251,0.92)', backdropFilter: 'blur(16px)',
        borderBottom: '1px solid #EDE9FE',
        position: 'sticky', top: 0, zIndex: 200,
        display: 'flex', alignItems: 'center',
        padding: '0 clamp(16px, 5vw, 40px)', height: 64, gap: 32,
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 }}>
          <img src="/assets/logo.svg" alt="Eventify" style={{ height: 28 }} onError={e => { e.target.style.display = 'none' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: '#1C1917' }}>
            Eventify
          </span>
        </Link>

        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          <NavLink to="/" label="Ивенты" />
          {isAuth && <NavLink to="/my" label="Мои ивенты" />}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isAuth ? (
            <>
              <button onClick={() => setShowCreate(true)} style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '9px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg,#8B5CF6,#7C3AED)', color: '#fff',
                fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 600,
                boxShadow: '0 2px 10px rgba(139,92,246,0.40)',
              }}>
                <Plus size={16} color="#fff" strokeWidth={2.5} />
                <span>Создать ивент</span>
              </button>
              <Link to="/my" style={{ textDecoration: 'none' }}>
                <Avatar name={currentUser?.name || '?'} size={38} />
              </Link>
              <button onClick={logout} title="Выйти" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', padding: 6,
                borderRadius: 8, transition: 'background 150ms',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#F5F5F4'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                <LogOut size={18} color="#A8A29E" />
              </button>
            </>
          ) : (
            <button onClick={() => setShowAuth(true)} style={{
              padding: '9px 22px', borderRadius: 10, border: 'none', cursor: 'pointer',
              background: 'linear-gradient(135deg,#8B5CF6,#7C3AED)', color: '#fff',
              fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 600,
              boxShadow: '0 2px 10px rgba(139,92,246,0.40)',
            }}>
              Войти
            </button>
          )}
        </div>
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showCreate && (
        <CreateEventModal
          onClose={() => setShowCreate(false)}
          onCreated={id => id && navigate(`/events/${id}`)}
        />
      )}
    </>
  )
}

function NavLink({ to, label }) {
  const active = window.location.pathname === to
  return (
    <Link to={to} style={{
      padding: '8px 16px', borderRadius: 10, textDecoration: 'none',
      fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 600,
      background: active ? '#EDE9FE' : 'transparent',
      color: active ? '#6D28D9' : '#78716C',
      transition: 'all 150ms',
    }}>
      {label}
    </Link>
  )
}
