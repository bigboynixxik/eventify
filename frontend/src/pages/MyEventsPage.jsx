import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Calendar, Clock, Lock, Crown, KeyRound, ArrowRight, Send } from 'lucide-react'
import { apiListMyEvents, apiCancelEvent, apiLeaveEvent, apiGetTelegramLink, apiJoinEvent, apiGetParticipants } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { StatusBadge } from '../components/Badge'
import Avatar from '../components/Avatar'
import CreateEventModal from '../components/CreateEventModal'
import { formatDate, formatTime, formatDuration, eventGrad, isOwnerRole } from '../utils/helpers'

export default function MyEventsPage() {
  const navigate = useNavigate()
  const { isAuth, currentUser, getUserId } = useAuth()
  const toast = useToast()

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('upcoming')
  const [showCreate, setShowCreate] = useState(false)

  const [joinCode, setJoinCode] = useState('')
  const [joining, setJoining] = useState(false)

  const [tgLink, setTgLink] = useState(null)
  const [tgLoading, setTgLoading] = useState(false)

  const currentUserId = getUserId()

  const load = useCallback(async () => {
    if (!isAuth) return
    setLoading(true)
    try {
      const res = await apiListMyEvents()
      setEvents(res.data?.events || [])
    } catch {
      toast('Не удалось загрузить ивенты', 'error')
    } finally {
      setLoading(false)
    }
  }, [isAuth, toast])

  useEffect(() => { load() }, [load])

  if (!isAuth) {
    navigate('/')
    return null
  }

  const now = new Date()
  const filtered = events.filter(e => {
    const d = e.starts_at?.seconds ? new Date(e.starts_at.seconds * 1000) : new Date(e.starts_at)
    if (tab === 'upcoming') return d >= now && e.status !== 'cancelled'
    if (tab === 'past') return d < now && e.status !== 'cancelled'
    if (tab === 'cancelled') return e.status === 'cancelled'
    return true
  })

  const handleCancel = async (ev, id) => {
    ev.stopPropagation()
    if (!confirm('Отменить мероприятие?')) return
    try {
      await apiCancelEvent(id)
      toast('Мероприятие отменено', 'success')
      load()
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleLeave = async (ev, id) => {
    ev.stopPropagation()
    if (!confirm('Покинуть мероприятие?')) return
    try {
      await apiLeaveEvent(id)
      toast('Вы вышли из мероприятия', 'success')
      load()
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleJoin = async () => {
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

  const handleGetTgLink = async () => {
    setTgLoading(true)
    try {
      const res = await apiGetTelegramLink()
      setTgLink(res.data?.link)
    } catch {
      toast('Не удалось получить ссылку', 'error')
    } finally {
      setTgLoading(false)
    }
  }

  return (
    <>
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)', paddingBottom: 80 }}>

        {/* Header Section */}
        <div style={{
          background: 'linear-gradient(135deg,#5B21B6 0%,#7C3AED 100%)',
          padding: 'clamp(40px, 6vw, 56px) clamp(16px, 5vw, 40px)',
          color: '#fff', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -60, right: -40, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
          <div style={{ maxWidth: 1000, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <Avatar name={currentUser?.name || currentUser?.login || '?'} size={64} />
              <div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(24px, 5vw, 32px)', lineHeight: 1.2 }}>Мои мероприятия</h1>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 4, fontFamily: 'var(--font-body)' }}>Управляйте своими событиями и участием</p>
              </div>
              <button
                onClick={() => setShowCreate(true)}
                style={{
                  marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8,
                  padding: '12px 24px', background: '#fff', color: '#7C3AED',
                  border: 'none', borderRadius: 12, fontWeight: 700, cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontSize: 15, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
              >
                <Plus size={18} strokeWidth={2.5} /> Создать
              </button>
            </div>

            {/* Quick Actions Bar */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{
                display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.15)',
                borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', padding: '4px 4px 4px 14px',
              }}>
                <KeyRound size={14} color="rgba(255,255,255,0.8)" />
                <input
                  value={joinCode} onChange={e => setJoinCode(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleJoin()}
                  placeholder="Вступить по коду…"
                  style={{ border: 'none', background: 'transparent', color: '#fff', fontSize: 13, outline: 'none', width: 140, padding: '8px 10px', fontFamily: 'var(--font-body)' }}
                />
                <button
                  onClick={handleJoin} disabled={joining}
                  style={{ background: '#fff', border: 'none', color: '#7C3AED', padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  {joining ? '…' : 'Вступить'}
                </button>
              </div>

              {!tgLink ? (
                <button
                  onClick={handleGetTgLink} disabled={tgLoading}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
                    background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)',
                  }}
                >
                  <Send size={14} /> {tgLoading ? 'Загрузка…' : 'Уведомления в Telegram'}
                </button>
              ) : (
                <a
                  href={tgLink} target="_blank" rel="noreferrer"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
                    background: '#0EA5E9', color: '#fff', border: 'none',
                    borderRadius: 10, fontSize: 13, fontWeight: 600, textDecoration: 'none', fontFamily: 'var(--font-body)',
                  }}
                >
                  <Send size={14} /> Подключить Telegram
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Tabs and Content */}
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 clamp(16px, 5vw, 40px)' }}>
          <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #E7E5E4', marginBottom: 32, marginTop: -1 }}>
            {[
              { id: 'upcoming', label: 'Предстоящие', count: events.filter(e => (e.starts_at?.seconds ? new Date(e.starts_at.seconds * 1000) : new Date(e.starts_at)) >= now && e.status !== 'cancelled').length },
              { id: 'past', label: 'Прошедшие', count: events.filter(e => (e.starts_at?.seconds ? new Date(e.starts_at.seconds * 1000) : new Date(e.starts_at)) < now && e.status !== 'cancelled').length },
              { id: 'cancelled', label: 'Отменённые', count: events.filter(e => e.status === 'cancelled').length },
            ].map(t => (
              <button
                key={t.id} onClick={() => setTab(t.id)}
                style={{
                  padding: '16px 4px', background: 'transparent', border: 'none',
                  borderBottom: tab === t.id ? '2px solid #7C3AED' : '2px solid transparent',
                  color: tab === t.id ? '#1C1917' : '#A8A29E', fontWeight: tab === t.id ? 700 : 500,
                  fontSize: 14, cursor: 'pointer', transition: 'all 200ms',
                  display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-body)',
                }}
              >
                {t.label}
                <span style={{ fontSize: 11, padding: '2px 8px', background: tab === t.id ? '#F5F3FF' : '#F5F5F4', borderRadius: 999, color: tab === t.id ? '#7C3AED' : '#A8A29E' }}>{t.count}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '64px 0', color: '#A8A29E', fontFamily: 'var(--font-body)' }}>Загрузка…</div>
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {filtered.map(e => (
                <UserEventCard
                  key={e.id} event={e} currentUserId={currentUserId}
                  muted={tab !== 'upcoming'}
                  onSelect={() => navigate(`/events/${e.id}`)}
                  onCancel={handleCancel}
                  onLeave={handleLeave}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreate && <CreateEventModal onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); load() }} />}
    </>
  )
}

function UserEventCard({ event: e, muted, currentUserId, onSelect, onCancel, onLeave }) {
  const { grad } = eventGrad(e.id)
  return (
    <div
      onClick={onSelect}
      style={{
        background: muted ? '#FDFCFB' : '#fff',
        borderRadius: 16, border: `1px solid ${muted ? '#E7E5E4' : '#EDE9FE'}`,
        boxShadow: muted ? 'none' : '0 2px 8px rgba(139,92,246,0.07)',
        display: 'flex', alignItems: 'stretch', overflow: 'hidden',
        opacity: muted ? 0.80 : 1, cursor: 'pointer',
        transition: 'box-shadow 180ms, border-color 180ms',
      }}
      onMouseEnter={ev => { if (!muted) { ev.currentTarget.style.boxShadow = '0 8px 28px rgba(139,92,246,0.18)'; ev.currentTarget.style.borderColor = '#C4B5FD' } }}
      onMouseLeave={ev => { ev.currentTarget.style.boxShadow = muted ? 'none' : '0 2px 8px rgba(139,92,246,0.07)'; ev.currentTarget.style.borderColor = muted ? '#E7E5E4' : '#EDE9FE' }}
    >
      <div style={{ width: 5, background: muted ? '#D6D3D1' : grad, flexShrink: 0 }} />
      <div style={{ flex: 1, padding: '18px 16px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7, flexWrap: 'wrap' }}>
          <StatusBadge status={e.status} />
          {e.is_private && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#F5F5F4', color: '#A8A29E', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, fontFamily: 'var(--font-body)' }}>
              <Lock size={10} color="#A8A29E" /> Приватное
            </span>
          )}
        </div>
        <h3 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16,
          color: muted ? '#A8A29E' : '#1C1917', marginBottom: 5,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{e.title}</h3>

        <ParticipantPreview eventId={e.id} />

        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#78716C', fontFamily: 'var(--font-body)' }}>
            <Calendar size={13} color="#A78BFA" /> {formatDate(e.starts_at)} · {formatTime(e.starts_at)}
          </span>
          {e.duration > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#78716C', fontFamily: 'var(--font-body)' }}>
              <Clock size={13} color="#A78BFA" /> {formatDuration(e.duration)}
            </span>
          )}
        </div>
      </div>
      {!muted && (
        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', gap: 8, flexShrink: 0 }}>
          <button onClick={ev => { ev.stopPropagation(); onSelect() }} style={{
            padding: '8px 18px', background: 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
            color: '#fff', border: 'none', borderRadius: 8,
            fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(139,92,246,0.35)',
          }}>Открыть</button>
          {(e.status === 'active' || e.status === 'draft') && (
            <>
              <button onClick={ev => onCancel(ev, e.id)} style={{
                padding: '6px 14px', background: 'transparent', color: '#A8A29E',
                border: '1px solid #E7E5E4', borderRadius: 8,
                fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 500, cursor: 'pointer',
              }}>Отменить</button>
              <button onClick={ev => onLeave(ev, e.id)} style={{
                padding: '6px 14px', background: 'transparent', color: '#BE123C',
                border: '1.5px solid #FECDD3', borderRadius: 8,
                fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}>Выйти</button>
            </>
          )}
        </div>
      )}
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
    <div style={{ textAlign: 'center', padding: '64px 0' }}>
      <div style={{ width: 64, height: 64, borderRadius: 20, background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
        <Calendar size={28} color="#C4B5FD" />
      </div>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, color: '#D6D3D1', marginBottom: 6 }}>Ивентов пока нет</p>
      <p style={{ fontSize: 13, color: '#D6D3D1', fontFamily: 'var(--font-body)' }}>Создайте событие или вступите по коду</p>
    </div>
  )
}
