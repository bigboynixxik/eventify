import { useState } from 'react'
import { X } from 'lucide-react'
import { apiCreateEvent } from '../api/client'
import { useToast } from './Toast'

const INP = {
  width: '100%', border: '1.5px solid #E7E5E4', borderRadius: 10,
  padding: '10px 14px', fontFamily: 'var(--font-body)', fontSize: 14,
  color: '#292524', outline: 'none', background: '#FDFCFB',
  boxSizing: 'border-box', transition: 'border-color 150ms',
}

const LABEL = { fontSize: 13, fontWeight: 600, color: '#44403C', fontFamily: 'var(--font-body)', marginBottom: 5, display: 'block' }

export default function CreateEventModal({ onClose, onCreated }) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    is_private: false,
    duration_minutes: 60,
    starts_at: '',
    location_name: '',
    max_participants: 0,
    location_coords: '',
  })

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.starts_at) {
      toast('Укажите название и дату начала', 'error')
      return
    }
    setLoading(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        is_private: form.is_private,
        duration_minutes: Number(form.duration_minutes) || 60,
        starts_at: new Date(form.starts_at).toISOString(),
        location_name: form.location_name.trim(),
        max_participants: Number(form.max_participants) || 0,
      }
      if (form.location_coords.trim()) payload.location_coords = form.location_coords.trim()

      const res = await apiCreateEvent(payload)
      toast('Мероприятие создано!', 'success')
      onCreated?.(res.data?.id)
      onClose()
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка создания', 'error')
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
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 20, padding: 32, width: '100%', maxWidth: 520,
          maxHeight: '90vh', overflowY: 'auto',
          boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
          display: 'flex', flexDirection: 'column', gap: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: '#1C1917' }}>
            Создать мероприятие
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="#A8A29E" />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={LABEL}>Название *</label>
            <input value={form.title} onChange={e => upd('title', e.target.value)} placeholder="Название мероприятия" style={INP} />
          </div>

          <div>
            <label style={LABEL}>Описание</label>
            <textarea
              value={form.description}
              onChange={e => upd('description', e.target.value)}
              placeholder="Расскажите о мероприятии…"
              rows={3}
              style={{ ...INP, resize: 'vertical', lineHeight: 1.6 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={LABEL}>Дата и время *</label>
              <input
                type="datetime-local"
                value={form.starts_at}
                onChange={e => upd('starts_at', e.target.value)}
                style={INP}
              />
            </div>
            <div>
              <label style={LABEL}>Длительность (мин)</label>
              <input
                type="number" min={5} step={5}
                value={form.duration_minutes}
                onChange={e => upd('duration_minutes', e.target.value)}
                style={INP}
              />
            </div>
          </div>

          <div>
            <label style={LABEL}>Место проведения</label>
            <input value={form.location_name} onChange={e => upd('location_name', e.target.value)} placeholder="Название места" style={INP} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={LABEL}>Макс. участников (0 = ∞)</label>
              <input
                type="number" min={0}
                value={form.max_participants}
                onChange={e => upd('max_participants', e.target.value)}
                style={INP}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
                <input
                  type="checkbox" checked={form.is_private}
                  onChange={e => upd('is_private', e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: '#8B5CF6', cursor: 'pointer' }}
                />
                <span style={{ fontSize: 14, fontWeight: 600, color: '#44403C', fontFamily: 'var(--font-body)' }}>
                  Приватное
                </span>
              </label>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: 12, background: '#F5F5F4', color: '#78716C',
            border: 'none', borderRadius: 10, fontFamily: 'var(--font-body)',
            fontWeight: 600, fontSize: 14, cursor: 'pointer',
          }}>
            Отмена
          </button>
          <button onClick={handleSubmit} disabled={loading} style={{
            flex: 2, padding: 12,
            background: loading ? '#A78BFA' : 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
            color: '#fff', border: 'none', borderRadius: 10,
            fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 14, cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(139,92,246,0.40)',
          }}>
            {loading ? 'Создаём…' : 'Создать мероприятие'}
          </button>
        </div>
      </div>
    </div>
  )
}
