import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, KeyRound, ArrowRight, Calendar, Clock, Lock, Users } from 'lucide-react'
import { apiListEvents, apiJoinEvent, apiGetParticipants } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { StatusBadge } from '../components/Badge'
import AuthModal from '../components/AuthModal'
import Avatar from '../components/Avatar'
import { formatDate, formatTime, formatDuration, eventGrad } from '../utils/helpers'

export default function HomePage() {
  const navigate = useNavigate()
  const { isAuth } = useAuth()
  const toast = useToast()

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [showAuth, setShowAuth] = useState(false)

  const [filters, setFilters] = useState({ start_after: '', starts_before: '', location_name: '' })
  const [showFilters, setShowFilters] = useState(false)

  const loadEvents = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search.trim()) { params.title = search.trim(); params.description = search.trim() }
      if (filters.start_after) params.start_after = new Date(filters.start_after).toISOString()
      if (filters.starts_before) params.starts_before = new Date(filters.starts_before).toISOString()
      if (filters.location_name.trim()) params.location_name = filters.location_name.trim()

      const res = await apiListEvents(params)
      setEvents(res.data?.events || [])
    } catch {
      toast('Не удалось загрузить мероприятия', 'error')
    } finally {
      setLoading(false)
    }
  }, [search, filters, toast])

  useEffect(() => {
    const t = setTimeout(loadEvents, 400)
    return () => clearTimeout(t)
  }, [loadEvents])

  const handleJoin = async () => {
    if (!isAuth) { setShowAuth(true); return }
    if (!joinCode.trim()) return
    setJoining(true)
    try {
      const res = await apiJoinEvent(joinCode.trim())
      if (res.data?.event_id) {
        toast('Вы присоединились!', 'success')
        navigate(`/events/${res.data.event_id}`)
      }
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Неверный код', 'error')
    } finally {
      setJoining(false)
      setJoinCode('')
    }
  }

  const clearFilters = () => {
    setSearch('')
    setFilters({ start_after: '', starts_before: '', location_name: '' })
  }

  const hasFilters = search || filters.start_after || filters.starts_before || filters.location_name

  return (
    <>
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>

        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg,#4C1D95 0%,#6D28D9 55%,#7C3AED 100%)',
          padding: 'clamp(40px, 8vw, 64px) clamp(16px, 5vw, 40px) clamp(40px, 7vw, 56px)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -80, right: -80, width: 340, height: 340, borderRadius: '50%', background: 'rgba(167,139,250,0.15)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -60, left: 200, width: 220, height: 220, borderRadius: '50%', background: 'rgba(20,184,166,0.12)', pointerEvents: 'none' }} />

          <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff',
              fontSize: 'clamp(28px, 6vw, 46px)', lineHeight: 1.12,
              letterSpacing: '-0.025em', marginBottom: 18,
            }}>
              Создавай события.<br />Объединяй людей.
            </h1>
            <p style={{
              fontFamily: 'var(--font-body)', fontSize: 'clamp(14px, 2.5vw, 17px)',
              color: 'rgba(255,255,255,0.68)', lineHeight: 1.65,
              marginBottom: 36, maxWidth: 480, margin: '0 auto 36px',
            }}>
              Eventify — сервис для создания и управления событиями: от вечеринок и концертов до рабочих встреч и пикников.
            </p>

            {/* Search */}
            <div style={{
              display: 'flex', alignItems: 'center', maxWidth: 560, margin: '0 auto',
              background: 'rgba(255,255,255,0.95)', borderRadius: 14, padding: '14px 20px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.20)',
            }}>
              <Search size={18} color="#8B5CF6" strokeWidth={2} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Поиск ивентов…"
                style={{
                  flex: 1, border: 'none', outline: 'none', background: 'transparent',
                  fontSize: 15, fontFamily: 'var(--font-body)', color: '#292524', margin: '0 12px',
                }}
              />
              {search && (
                <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                  <X size={16} color="#A8A29E" />
                </button>
              )}
            </div>

            {/* Join by code */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: 560, margin: '10px auto 0', justifyContent: 'center' }}>
              <div style={{
                display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.12)',
                borderRadius: 10, border: '1px solid rgba(255,255,255,0.22)', overflow: 'hidden',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px' }}>
                  <KeyRound size={14} color="rgba(255,255,255,0.7)" />
                  <input
                    value={joinCode}
                    onChange={e => setJoinCode(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleJoin()}
                    placeholder="Вступить по коду…"
                    style={{
                      border: 'none', outline: 'none', background: 'transparent',
                      fontSize: 13, fontFamily: 'var(--font-body)', color: '#fff', width: 160,
                    }}
                  />
                </div>
                <button
                  onClick={handleJoin}
                  disabled={joining}
                  style={{
                    padding: '8px 16px', background: 'rgba(255,255,255,0.18)', border: 'none',
                    borderLeft: '1px solid rgba(255,255,255,0.18)', cursor: 'pointer',
                    fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600,
                    color: '#fff', whiteSpace: 'nowrap',
                  }}
                >
                  {joining ? '…' : 'Войти'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Filters bar */}
        <div style={{
          background: '#fff', borderBottom: '1px solid #EDE9FE',
          padding: '12px clamp(16px, 5vw, 40px)',
          display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center',
        }}>
          <button
            onClick={() => setShowFilters(v => !v)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 16px', background: showFilters ? '#EDE9FE' : '#F5F5F4',
              color: showFilters ? '#6D28D9' : '#78716C',
              border: 'none', borderRadius: 999,
              fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            Фильтры {hasFilters && '•'}
          </button>

          {showFilters && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#78716C', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>После:</span>
                <input
                  type="date" value={filters.start_after}
                  onChange={e => setFilters(f => ({ ...f, start_after: e.target.value }))}
                  style={{ border: '1.5px solid #E7E5E4', borderRadius: 8, padding: '5px 10px', fontSize: 13, fontFamily: 'var(--font-body)', outline: 'none', color: '#292524' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#78716C', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>До:</span>
                <input
                  type="date" value={filters.starts_before}
                  onChange={e => setFilters(f => ({ ...f, starts_before: e.target.value }))}
                  style={{ border: '1.5px solid #E7E5E4', borderRadius: 8, padding: '5px 10px', fontSize: 13, fontFamily: 'var(--font-body)', outline: 'none', color: '#292524' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#78716C', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>Место:</span>
                <input
                  value={filters.location_name}
                  onChange={e => setFilters(f => ({ ...f, location_name: e.target.value }))}
                  placeholder="Название места"
                  style={{ border: '1.5px solid #E7E5E4', borderRadius: 8, padding: '5px 10px', fontSize: 13, fontFamily: 'var(--font-body)', outline: 'none', color: '#292524' }}
                />
              </div>
            </>
          )}

          {hasFilters && (
            <button onClick={clearFilters} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '7px 14px', background: '#F5F5F4', color: '#A8A29E',
              border: 'none', borderRadius: 999,
              fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}>
              <X size={13} strokeWidth={2.5} /> Сбросить
            </button>
          )}
        </div>

        {/* Event grid */}
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(24px, 5vw, 40px) clamp(16px, 5vw, 40px) 80px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#A8A29E', fontFamily: 'var(--font-body)' }}>
              Загрузка…
            </div>
          ) : events.length === 0 ? (
            <EmptyState />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
              {events.map(e => <EventCard key={e.id} event={e} onSelect={() => navigate(`/events/${e.id}`)} />)}
            </div>
          )}
        </div>
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  )
}

function EventCard({ event: e, onSelect }) {
  const { grad } = eventGrad(e.id)
  return (
    <div
      onClick={onSelect}
      style={{
        background: '#fff', borderRadius: 20, overflow: 'hidden', cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(139,92,246,0.08), 0 1px 3px rgba(0,0,0,0.06)',
        border: '1px solid #EDE9FE', display: 'flex', flexDirection: 'column',
        transition: 'transform 200ms, box-shadow 200ms',
      }}
      onMouseEnter={ev => { ev.currentTarget.style.transform = 'translateY(-4px)'; ev.currentTarget.style.boxShadow = '0 16px 40px rgba(139,92,246,0.18)' }}
      onMouseLeave={ev => { ev.currentTarget.style.transform = 'none'; ev.currentTarget.style.boxShadow = '0 2px 8px rgba(139,92,246,0.08), 0 1px 3px rgba(0,0,0,0.06)' }}
    >
      {/* Gradient hero */}
      <div style={{ height: 140, background: grad, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(0,0,0,0.35) 0%,transparent 55%)' }} />
        {e.is_private && (
          <div style={{
            position: 'absolute', top: 12, right: 12,
            display: 'inline-flex', alignItems: 'center', gap: 5,
            background: 'rgba(0,0,0,0.28)', backdropFilter: 'blur(6px)',
            color: 'rgba(255,255,255,0.92)', fontSize: 11, fontWeight: 600,
            padding: '4px 10px', borderRadius: 999, fontFamily: 'var(--font-body)',
          }}>
            <Lock size={10} /> Приватное
          </div>
        )}
      </div>

      <div style={{ padding: '16px 18px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <StatusBadge status={e.status} />
        <h3 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16,
          color: '#1C1917', lineHeight: 1.3,
        }}>{e.title}</h3>
        {e.description && (
          <p style={{
            fontFamily: 'var(--font-body)', fontSize: 13, color: '#78716C', lineHeight: 1.6,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {e.description}
          </p>
        )}

        <ParticipantPreview eventId={e.id} />

        <div style={{ display: 'flex', gap: 14, paddingTop: 10, borderTop: '1px solid #F5F3FF', marginTop: 'auto' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#57534E', fontFamily: 'var(--font-body)' }}>
            <Calendar size={13} color="#A78BFA" />
            {formatDate(e.starts_at)} · {formatTime(e.starts_at)}
          </span>
          {e.duration > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#57534E', fontFamily: 'var(--font-body)' }}>
              <Clock size={13} color="#A78BFA" />
              {formatDuration(e.duration)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function ParticipantPreview({ eventId }) {
  const [parts, setParts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiGetParticipants(eventId).then(res => {
      setParts(Array.isArray(res.data) ? res.data : [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [eventId])

  if (loading || parts.length === 0) return <div style={{ height: 24, marginTop: 4 }} />

  const shown = parts.slice(0, 3)
  const extra = parts.length - shown.length

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {shown.map((p, i) => (
          <div key={p.user_id || i} style={{
            marginLeft: i === 0 ? 0 : -10,
            border: '2px solid #fff',
            borderRadius: '50%',
            zIndex: 10 - i
          }}>
            <Avatar name={p.name || p.login || '?'} size={24} index={i} />
          </div>
        ))}
        {extra > 0 && (
          <div style={{
            marginLeft: -10,
            width: 24, height: 24, borderRadius: '50%',
            background: '#F5F3FF', border: '2px solid #fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 700, color: '#7C3AED', zIndex: 0,
            fontFamily: 'var(--font-display)'
          }}>
            +{extra}
          </div>
        )}
      </div>
      <span style={{ fontSize: 12, color: '#A8A29E', fontFamily: 'var(--font-body)' }}>
        {parts.length} {parts.length === 1 ? 'участник' : parts.length < 5 ? 'участника' : 'участников'}
      </span>
    </div>
  )
}

function EmptyState() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <div style={{
        width: 72, height: 72, borderRadius: 24, background: '#F5F3FF',
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
      }}>
        <Calendar size={32} color="#A78BFA" />
      </div>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: '#A8A29E', marginBottom: 6 }}>
        Ивентов не найдено
      </p>
      <p style={{ fontSize: 14, color: '#D6D3D1', fontFamily: 'var(--font-body)' }}>
        Попробуйте изменить поисковый запрос или фильтры
      </p>
    </div>
  )
}
