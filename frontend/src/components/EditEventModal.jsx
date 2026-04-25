import { useState } from 'react'
import { X } from 'lucide-react'
import { apiUpdateEvent } from '../api/client'
import { useToast } from './Toast'

const INP = {
  width: '100%', border: '1.5px solid #E7E5E4', borderRadius: 10,
  padding: '10px 14px', fontFamily: 'var(--font-body)', fontSize: 14,
  color: '#292524', outline: 'none', background: '#FDFCFB',
  boxSizing: 'border-box',
}
const LABEL = { fontSize: 13, fontWeight: 600, color: '#44403C', fontFamily: 'var(--font-body)', marginBottom: 5, display: 'block' }

function toLocalDatetime(isoStr) {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EditEventModal({ event, onClose, onUpdated }) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: event.title || '',
    description: event.description || '',
    starts_at: toLocalDatetime(event.starts_at),
    location_name: event.location_name || '',
    location_coords: event.location_coords || '',
  })

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast('Укажите название', 'error'); return }
    setLoading(true)
    try {
      const payload = {}
      if (form.title.trim() !== event.title) payload.title = form.title.trim()
      if (form.description.trim() !== (event.description || '')) payload.description = form.description.trim()
      if (form.starts_at && form.starts_at !== toLocalDatetime(event.starts_at))
        payload.starts_at = new Date(form.starts_at).toISOString()
      if (form.location_name.trim() !== (event.location_name || '')) payload.location_name = form.location_name.trim()
      if (form.location_coords.trim() !== (event.location_coords || '')) payload.location_coords = form.location_coords.trim()

      const res = await apiUpdateEvent(event.id, payload)
      toast('Мероприятие обновлено', 'success')
      onUpdated?.(res.data?.event || res.data)
      onClose()
    } catch (err) {
      toast(err.response?.data?.error?.message || 'Ошибка обновления', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(28,25,23,0.55)',
        backdropFilter: 'blur(4px)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 20, padding: 32, width: '100%', maxWidth: 500,
          maxHeight: '90vh', overflowY: 'auto',
          boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
          display: 'flex', flexDirection: 'column', gap: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: '#1C1917' }}>
            Редактировать
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="#A8A29E" />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={LABEL}>Название</label>
            <input value={form.title} onChange={e => upd('title', e.target.value)} style={INP} />
          </div>
          <div>
            <label style={LABEL}>Описание</label>
            <textarea value={form.description} onChange={e => upd('description', e.target.value)} rows={3} style={{ ...INP, resize: 'vertical', lineHeight: 1.6 }} />
          </div>
          <div>
            <label style={LABEL}>Дата и время</label>
            <input type="datetime-local" value={form.starts_at} onChange={e => upd('starts_at', e.target.value)} style={INP} />
          </div>
          <div>
            <label style={LABEL}>Место проведения</label>
            <input value={form.location_name} onChange={e => upd('location_name', e.target.value)} placeholder="Название места" style={INP} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: 12, background: '#F5F5F4', color: '#78716C',
            border: 'none', borderRadius: 10, fontFamily: 'var(--font-body)',
            fontWeight: 600, fontSize: 14, cursor: 'pointer',
          }}>Отмена</button>
          <button onClick={handleSubmit} disabled={loading} style={{
            flex: 2, padding: 12,
            background: loading ? '#A78BFA' : 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
            color: '#fff', border: 'none', borderRadius: 10,
            fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 14, cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(139,92,246,0.40)',
          }}>
            {loading ? 'Сохраняем…' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  )
}
