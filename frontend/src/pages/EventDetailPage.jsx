import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Calendar, Clock, Globe, Lock, Crown,
  Plus, X, Check, Trash2, Link, Pencil, Ban, CheckCircle2, Send,
} from 'lucide-react'
import {
  apiGetEvent, apiGetParticipants, apiGetChecklist,
  apiLeaveEvent, apiCancelEvent, apiCreateInviteLink, apiJoinEvent,
  apiRemoveParticipant, apiAddChecklistItem, apiRemoveChecklistItem, apiMarkItemPurchased,
} from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { StatusBadge, ParticipantStatusBadge } from '../components/Badge'
import Avatar from '../components/Avatar'
import EditEventModal from '../components/EditEventModal'
import AuthModal from '../components/AuthModal'
import { formatDate, formatTime, formatDuration, eventGrad, isOwnerRole } from '../utils/helpers'

export default function EventDetailPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { isAuth, getUserId } = useAuth()
  const toast = useToast()

  const [event, setEvent] = useState(null)
  const [participants, setParticipants] = useState([])
  const [checklist, setChecklist] = useState([])
  const [loading, setLoading] = useState(true)

  const [showEdit, setShowEdit] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [addingItem, setAddingItem] = useState(false)
  const [newItem, setNewItem] = useState({ title: '', quantity: 1, unit: 'шт.' })
  const [inviteType, setInviteType] = useState('single')
  const [inviteExpiry, setInviteExpiry] = useState('')
  const [generatedCode, setGeneratedCode] = useState(null)
  const [inviteLoading, setInviteLoading] = useState(false)
  const [joining, setJoining] = useState(false)

  const currentUserId = getUserId()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [evRes, partRes] = await Promise.all([
        apiGetEvent(eventId),
        apiGetParticipants(eventId),
      ])
      setEvent(evRes.data?.event || evRes.data)
      setParticipants(Array.isArray(partRes.data) ? partRes.data : [])

      if (isAuth) {
        try {
          const clRes = await apiGetChecklist(eventId)
          setChecklist(clRes.data?.checklist || [])
        } catch {
          // checklist may be empty or require participant status
        }
      }
    } catch {
      toast('Не удалось загрузить мероприятие', 'error')
    } finally {
      setLoading(false)
    }
  }, [eventId, isAuth, toast])

  useEffect(() => { load() }, [load])

  const myParticipant = participants.find(p => p.user_id === currentUserId)
  const isOwner = myParticipant ? isOwnerRole(myParticipant.role) : false
  const isMember = !!myParticipant
  const confirmedCount = participants.filter(p => p.status === 'confirmed').length
  const checkedCount = checklist.filter(i => i.is_purchased).length

  const handleLeave = async () => {
    try {
      await apiLeaveEvent(eventId)
      toast('Вы покинули мероприятие', 'success')
      setParticipants(prev => prev.filter(p => p.user_id !== currentUserId))
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleCancel = async () => {
    if (!confirm('Отменить мероприятие?')) return
    try {
      await apiCancelEvent(eventId)
      setEvent(prev => ({ ...prev, status: 'cancelled' }))
      toast('Мероприятие отменено', 'success')
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleRemoveParticipant = async (userId) => {
    try {
      await apiRemoveParticipant(eventId, userId)
      setParticipants(prev => prev.filter(p => p.user_id !== userId))
      toast('Участник удалён', 'success')
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleAddItem = async () => {
    if (!newItem.title.trim()) return
    try {
      const res = await apiAddChecklistItem(eventId, newItem.title.trim(), Number(newItem.quantity), newItem.unit)
      setChecklist(prev => [...prev, {
        id: res.data?.item_id || Date.now().toString(),
        title: newItem.title.trim(),
        quantity: Number(newItem.quantity),
        unit: newItem.unit,
        is_purchased: false,
        buyer_id: null,
      }])
      setNewItem({ title: '', quantity: 1, unit: 'шт.' })
      setAddingItem(false)
      toast('Добавлено', 'success')
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleRemoveItem = async (itemId) => {
    try {
      await apiRemoveChecklistItem(eventId, itemId)
      setChecklist(prev => prev.filter(i => i.id !== itemId))
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleTogglePurchased = async (item) => {
    const newVal = !item.is_purchased
    try {
      await apiMarkItemPurchased(eventId, item.id, newVal, newVal ? currentUserId : null)
      setChecklist(prev => prev.map(i =>
        i.id === item.id ? { ...i, is_purchased: newVal, buyer_id: newVal ? currentUserId : null } : i
      ))
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка', 'error')
    }
  }

  const handleCreateInvite = async () => {
    if (!inviteExpiry) { toast('Укажите срок действия', 'error'); return }
    setInviteLoading(true)
    try {
      const res = await apiCreateInviteLink(eventId, inviteType, new Date(inviteExpiry + 'T23:59:59').toISOString())
      setGeneratedCode(res.data?.event_code)
      toast('Ссылка создана!', 'success')
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка создания ссылки', 'error')
    } finally {
      setInviteLoading(false)
    }
  }

  const handleAutoJoin = async () => {
    if (!isAuth) { setShowAuth(true); return }
    setJoining(true)
    try {
      // 1. Create a single-use invite link
      const expiry = new Date()
      expiry.setDate(expiry.getDate() + 7)
      const res = await apiCreateInviteLink(eventId, 'single', expiry.toISOString())
      const code = res.data?.event_code
      
      if (!code) throw new Error('Failed to generate invite code')

      // 2. Join the event using that code
      await apiJoinEvent(code)
      
      toast('Вы присоединились к мероприятию!', 'success')
      load() // Reload event data and participants
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Не удалось присоединиться', 'error')
    } finally {
      setJoining(false)
    }
  }

  const copyCode = (code) => {
    navigator.clipboard.writeText(code).then(() => toast('Код скопирован', 'success'))
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-app)', color: '#A8A29E', fontFamily: 'var(--font-body)' }}>
        Загрузка…
      </div>
    )
  }

  if (!event) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-app)' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: '#A8A29E' }}>Мероприятие не найдено</p>
          <button onClick={() => navigate('/')} style={{ marginTop: 16, padding: '10px 24px', background: '#8B5CF6', color: '#fff', border: 'none', borderRadius: 10, fontFamily: 'var(--font-body)', fontWeight: 600, cursor: 'pointer' }}>На главную</button>
        </div>
      </div>
    )
  }

  const { grad } = eventGrad(event.id)
  const isJoinable = event.status === 'active' || event.status === 'draft'

  return (
    <>
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>

        {/* Hero */}
        <div style={{ height: 280, position: 'relative', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: grad, position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,rgba(0,0,0,0.1) 0%,rgba(0,0,0,0.55) 100%)' }} />
            <button onClick={() => navigate(-1)} style={{
              position: 'absolute', top: 24, left: 'clamp(16px, 5vw, 40px)',
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.28)', borderRadius: 10,
              padding: '8px 18px', color: '#fff', fontFamily: 'var(--font-body)',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}>
              <ArrowLeft size={15} color="#fff" strokeWidth={2} /> Назад
            </button>

            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 'clamp(16px, 3vw, 28px) clamp(16px, 5vw, 40px)' }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                <StatusBadge status={event.status} />
                {event.is_private && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    background: 'rgba(0,0,0,0.22)', color: 'rgba(255,255,255,0.9)',
                    fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 999,
                    fontFamily: 'var(--font-body)',
                  }}>
                    <Lock size={11} color="rgba(255,255,255,0.9)" /> Приватное
                  </span>
                )}
              </div>
              <h1 style={{
                fontFamily: 'var(--font-display)', fontWeight: 800,
                fontSize: 'clamp(22px, 5vw, 38px)', color: '#fff',
                lineHeight: 1.12, letterSpacing: '-0.025em',
                textShadow: '0 2px 12px rgba(0,0,0,0.30)',
              }}>
                {event.title}
              </h1>
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{
          maxWidth: 1100, margin: '0 auto',
          padding: 'clamp(24px, 5vw, 40px) clamp(16px, 5vw, 40px) 80px',
          display: 'flex', gap: 32, alignItems: 'flex-start',
          flexWrap: 'wrap',
        }}>

          {/* Main column */}
          <div style={{ flex: 1, minWidth: 280, display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Description */}
            {event.description && (
              <Card title="Описание">
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 15, color: '#57534E', lineHeight: 1.7 }}>
                  {event.description}
                </p>
              </Card>
            )}

            {/* Participants */}
            <Card
              title={`Участники — ${confirmedCount} из ${participants.length} подтвердили`}
              action={<span style={{ fontSize: 12, fontWeight: 600, color: '#15803D', background: '#F0FDF4', padding: '3px 10px', borderRadius: 999, fontFamily: 'var(--font-body)' }}>{confirmedCount} идут</span>}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {participants.length === 0 && (
                  <p style={{ fontSize: 14, color: '#D6D3D1', fontFamily: 'var(--font-body)', padding: '8px 0' }}>Нет участников</p>
                )}
                {participants.map((p, i) => (
                  <ParticipantRow
                    key={p.user_id}
                    participant={p}
                    index={i}
                    isOwner={isOwner}
                    isMe={p.user_id === currentUserId}
                    onRemove={handleRemoveParticipant}
                  />
                ))}
              </div>
            </Card>

            {/* Checklist (auth required) */}
            {isAuth && (
              <Card
                title={`Чеклист — ${checkedCount} / ${checklist.length}`}
                action={
                  isMember && (
                    <button onClick={() => setAddingItem(v => !v)} style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px',
                      background: addingItem ? '#F5F5F4' : 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
                      color: addingItem ? '#78716C' : '#fff',
                      border: 'none', borderRadius: 8,
                      fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      boxShadow: addingItem ? 'none' : '0 2px 8px rgba(139,92,246,0.35)',
                    }}>
                      {addingItem ? <X size={14} color="#78716C" /> : <Plus size={14} color="#fff" />}
                      {addingItem ? 'Отмена' : 'Добавить'}
                    </button>
                  )
                }
              >
                {checklist.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ height: 6, background: '#F5F5F4', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', background: 'linear-gradient(90deg,#8B5CF6,#14B8A6)',
                        borderRadius: 99, transition: 'width 300ms',
                        width: `${checklist.length ? (checkedCount / checklist.length) * 100 : 0}%`,
                      }} />
                    </div>
                    <span style={{ fontSize: 12, color: '#A8A29E', fontFamily: 'var(--font-body)', marginTop: 5, display: 'block' }}>
                      {checkedCount} из {checklist.length} куплено
                    </span>
                  </div>
                )}

                {addingItem && (
                  <div style={{
                    background: '#F5F3FF', border: '1.5px dashed #C4B5FD', borderRadius: 12,
                    padding: 16, marginBottom: 12, display: 'flex', gap: 10, flexWrap: 'wrap',
                  }}>
                    <input
                      value={newItem.title} onChange={e => setNewItem(v => ({ ...v, title: e.target.value }))}
                      placeholder="Название предмета…"
                      style={{ flex: '1 1 150px', border: '1.5px solid #E7E5E4', borderRadius: 8, padding: '9px 12px', fontFamily: 'var(--font-body)', fontSize: 14, color: '#292524', outline: 'none', background: '#fff' }}
                    />
                    <input
                      type="number" min={1} value={newItem.quantity}
                      onChange={e => setNewItem(v => ({ ...v, quantity: Number(e.target.value) }))}
                      style={{ width: 66, border: '1.5px solid #E7E5E4', borderRadius: 8, padding: '9px 10px', fontFamily: 'var(--font-body)', fontSize: 14, color: '#292524', outline: 'none', background: '#fff', textAlign: 'center' }}
                    />
                    <input
                      value={newItem.unit} onChange={e => setNewItem(v => ({ ...v, unit: e.target.value }))}
                      placeholder="шт."
                      style={{ width: 68, border: '1.5px solid #E7E5E4', borderRadius: 8, padding: '9px 10px', fontFamily: 'var(--font-body)', fontSize: 14, color: '#292524', outline: 'none', background: '#fff' }}
                    />
                    <button onClick={handleAddItem} style={{
                      padding: '9px 20px', background: 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
                      color: '#fff', border: 'none', borderRadius: 8,
                      fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(139,92,246,0.35)',
                    }}>Добавить</button>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {checklist.map(item => (
                    <ChecklistItem
                      key={item.id} item={item}
                      isOwner={isOwner} isMember={isMember}
                      onToggle={handleTogglePurchased}
                      onRemove={handleRemoveItem}
                      participants={participants}
                    />
                  ))}
                  {checklist.length === 0 && !addingItem && (
                    <p style={{ fontSize: 14, color: '#D6D3D1', fontFamily: 'var(--font-body)', padding: '8px 0' }}>
                      Список пуст — добавьте первый пункт!
                    </p>
                  )}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <aside style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 88 }}>

            {/* Event details */}
            <SideCard title="Детали ивента">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { icon: <Calendar size={16} color="#8B5CF6" />, label: 'Дата и время', value: `${formatDate(event.starts_at)}, ${formatTime(event.starts_at)}` },
                  { icon: <Clock size={16} color="#8B5CF6" />, label: 'Длительность', value: formatDuration(event.duration) || '—' },
                  { icon: event.is_private ? <Lock size={16} color="#8B5CF6" /> : <Globe size={16} color="#8B5CF6" />, label: 'Доступность', value: event.is_private ? 'Приватное' : 'Публичное' },
                ].map(({ icon, label, value }) => (
                  <div key={label} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#A8A29E', fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: 2 }}>{label}</div>
                      <div style={{ fontSize: 14, color: '#292524', fontFamily: 'var(--font-body)', fontWeight: 600 }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SideCard>

            {/* Join / Leave / Owner actions */}
            <SideCard>
              {isOwner ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', background: '#F5F3FF', borderRadius: 12, border: '1px solid #EDE9FE' }}>
                    <Crown size={16} color="#7C3AED" />
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#6D28D9', fontFamily: 'var(--font-body)' }}>Вы организатор</span>
                  </div>
                  <button onClick={() => setShowEdit(true)} style={{
                    width: '100%', padding: 11, background: '#F5F5F4', color: '#44403C',
                    border: '1px solid #E7E5E4', borderRadius: 12,
                    fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}>
                    <Pencil size={15} color="#57534E" /> Редактировать
                  </button>
                  {event.status !== 'cancelled' && event.status !== 'completed' && (
                    <button onClick={handleCancel} style={{
                      width: '100%', padding: 11, background: 'transparent', color: '#BE123C',
                      border: '1.5px solid #FECDD3', borderRadius: 12,
                      fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}>
                      <Ban size={15} color="#BE123C" /> Отменить ивент
                    </button>
                  )}
                </div>
              ) : isMember ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: '#F0FDF4', borderRadius: 12, border: '1px solid #BBF7D0' }}>
                    <CheckCircle2 size={18} color="#22C55E" strokeWidth={2} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#15803D', fontFamily: 'var(--font-body)' }}>Вы участвуете</span>
                  </div>
                  {event.status === 'active' && (
                    <button onClick={handleLeave} style={{
                      width: '100%', padding: 11, background: 'transparent', color: '#BE123C',
                      border: '1.5px solid #FECDD3', borderRadius: 12,
                      fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                    }}>Покинуть ивент</button>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {!isAuth && (
                    <p style={{ fontSize: 13, color: '#A8A29E', fontFamily: 'var(--font-body)', textAlign: 'center', lineHeight: 1.5 }}>
                      Войдите, чтобы присоединиться к мероприятию
                    </p>
                  )}
                  {isJoinable ? (
                    <button 
                      onClick={handleAutoJoin} 
                      disabled={joining}
                      style={{
                        width: '100%', padding: 12, background: 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
                        color: '#fff', border: 'none', borderRadius: 12,
                        fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 15, cursor: 'pointer',
                        boxShadow: '0 4px 14px rgba(139,92,246,0.35)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                      }}
                    >
                      {joining ? 'Присоединение...' : <><Check size={18} /> Присоединиться</>}
                    </button>
                  ) : (
                    <p style={{ fontSize: 13, color: '#A8A29E', fontFamily: 'var(--font-body)', textAlign: 'center', lineHeight: 1.5 }}>
                      Запись на это мероприятие закрыта
                    </p>
                  )}
                </div>
              )}
            </SideCard>

            {/* Create invite link (owner or anyone for public events) */}
            {isAuth && (isOwner || !event.is_private || isMember) && event.status === 'active' && (
              <SideCard title="Пригласить участников">
                <div style={{ display: 'flex', background: '#F5F5F4', borderRadius: 10, padding: 4, marginBottom: 12 }}>
                  {[{ id: 'single', label: 'Разовая' }, { id: 'multi', label: 'Лимит' }, { id: 'unlimited', label: 'Без лимита' }].map(({ id, label }) => (
                    <button key={id} onClick={() => setInviteType(id)} style={{
                      flex: 1, padding: '7px 4px', borderRadius: 8, border: 'none', cursor: 'pointer',
                      fontFamily: 'var(--font-body)', fontSize: 11, fontWeight: 600,
                      background: inviteType === id ? '#fff' : 'transparent',
                      color: inviteType === id ? '#1C1917' : '#A8A29E',
                      boxShadow: inviteType === id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                      transition: 'all 150ms',
                    }}>{label}</button>
                  ))}
                </div>
                <div style={{ marginBottom: 10 }}>
                  <label style={{ fontSize: 11, color: '#78716C', fontFamily: 'var(--font-body)', fontWeight: 500, display: 'block', marginBottom: 5 }}>Действует до</label>
                  <input
                    type="date" value={inviteExpiry}
                    onChange={e => setInviteExpiry(e.target.value)}
                    style={{ width: '100%', border: '1.5px solid #E7E5E4', borderRadius: 8, padding: '8px 10px', fontSize: 13, fontFamily: 'var(--font-body)', outline: 'none', color: '#292524', boxSizing: 'border-box' }}
                  />
                </div>
                <button onClick={handleCreateInvite} disabled={inviteLoading} style={{
                  width: '100%', padding: 11,
                  background: inviteLoading ? '#A78BFA' : 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
                  color: '#fff', border: 'none', borderRadius: 10,
                  fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: '0 2px 10px rgba(139,92,246,0.40)',
                }}>
                  <Link size={15} color="#fff" /> {inviteLoading ? '…' : 'Создать ссылку'}
                </button>
                {generatedCode && (
                  <div
                    style={{
                      marginTop: 12, background: '#F5F3FF', border: '1.5px dashed #C4B5FD',
                      borderRadius: 10, padding: '12px 14px', cursor: 'pointer',
                    }}
                    onClick={() => copyCode(generatedCode)}
                    title="Нажмите для копирования"
                  >
                    <div style={{ fontSize: 11, color: '#6D28D9', fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: 5 }}>Код приглашения (нажмите для копирования):</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600, color: '#5B21B6', letterSpacing: '0.05em', wordBreak: 'break-all' }}>
                      {generatedCode}
                    </div>
                  </div>
                )}
              </SideCard>
            )}
          </aside>
        </div>
      </div>

      {showEdit && <EditEventModal event={event} onClose={() => setShowEdit(false)} onUpdated={updated => setEvent(prev => ({ ...prev, ...updated }))} />}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  )
}

function Card({ title, action, children }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 18, padding: 24,
      boxShadow: '0 4px 20px rgba(139,92,246,0.06)', border: '1px solid #EDE9FE',
    }}>
      {(title || action) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          {title && <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: '#1C1917' }}>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

function SideCard({ title, children }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 18, padding: 22,
      boxShadow: '0 4px 20px rgba(139,92,246,0.08)', border: '1px solid #EDE9FE',
    }}>
      {title && <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: '#1C1917', marginBottom: 18 }}>{title}</h3>}
      {children}
    </div>
  )
}

function ParticipantRow({ participant: p, index, isOwner, isMe, onRemove }) {
  const pOwner = isOwnerRole(p.role)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #F5F3FF' }}>
      <Avatar name={p.name || '?'} size={38} index={index} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: '#292524', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {p.name || 'Участник'}{isMe ? ' (вы)' : ''}
          </span>
          {pOwner && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#F5F3FF', color: '#6D28D9', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, fontFamily: 'var(--font-body)' }}>
              <Crown size={10} color="#7C3AED" /> Организатор
            </span>
          )}
        </div>
        {p.login && <span style={{ fontSize: 12, color: '#A8A29E', fontFamily: 'var(--font-body)' }}>@{p.login}</span>}
      </div>
      <ParticipantStatusBadge status={p.status} />
      {isOwner && !isMe && !pOwner && (
        <button onClick={() => onRemove(p.user_id)} style={{
          width: 28, height: 28, borderRadius: 8, background: '#FFF1F2', border: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
        }}>
          <X size={13} color="#BE123C" strokeWidth={2.5} />
        </button>
      )}
    </div>
  )
}

function ChecklistItem({ item, isOwner, isMember, onToggle, onRemove, participants }) {
  const buyer = participants.find(p => p.user_id === item.buyer_id)
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px',
      borderRadius: 12, transition: 'background 200ms, border-color 200ms',
      background: item.is_purchased ? '#F0FDF4' : '#FDFCFB',
      border: `1px solid ${item.is_purchased ? '#BBF7D0' : '#E7E5E4'}`,
    }}>
      <button
        onClick={() => (isOwner || isMember) && onToggle(item)}
        style={{
          width: 24, height: 24, borderRadius: 7, flexShrink: 0,
          cursor: (isOwner || isMember) ? 'pointer' : 'default',
          background: item.is_purchased ? 'linear-gradient(135deg,#8B5CF6,#14B8A6)' : '#fff',
          border: `2px solid ${item.is_purchased ? '#A78BFA' : '#D6D3D1'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 150ms',
        }}
      >
        {item.is_purchased && <Check size={13} color="#fff" strokeWidth={3} />}
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{
          fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500,
          color: item.is_purchased ? '#15803D' : '#292524',
          textDecoration: item.is_purchased ? 'line-through' : 'none',
        }}>
          {item.title}
        </span>
        <div style={{ display: 'flex', gap: 12, marginTop: 2 }}>
          <span style={{ fontSize: 12, color: '#A8A29E', fontFamily: 'var(--font-body)' }}>{item.quantity} {item.unit}</span>
          {buyer && <span style={{ fontSize: 12, color: '#15803D', fontFamily: 'var(--font-body)', fontWeight: 500 }}>Купил: {buyer.name?.split(' ')[0]}</span>}
        </div>
      </div>

      {isOwner && (
        <button
          onClick={() => onRemove(item.id)}
          style={{
            width: 28, height: 28, borderRadius: 8, background: 'transparent',
            border: '1px solid #E7E5E4', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'background 150ms',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#FFF1F2'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <Trash2 size={13} color="#A8A29E" strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
