export function formatDate(isoStr) {
  if (!isoStr) return '—'
  // Handle gRPC timestamp object { seconds, nanos }
  if (isoStr && typeof isoStr === 'object' && typeof isoStr.seconds === 'number') {
    const d = new Date(isoStr.seconds * 1000)
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
  }
  const d = new Date(isoStr)
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

export function formatTime(isoStr) {
  if (!isoStr) return ''
  // Handle gRPC timestamp object { seconds, nanos }
  if (isoStr && typeof isoStr === 'object' && typeof isoStr.seconds === 'number') {
    const d = new Date(isoStr.seconds * 1000)
    return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  }
  const d = new Date(isoStr)
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export function formatDuration(minutes) {
  if (!minutes) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h > 0 && m > 0) return `${h} ч ${m} мин`
  if (h > 0) return `${h} ч`
  return `${m} мин`
}

// Deterministic gradient selection by string (for visual variety on event cards)
const EVENT_GRADS = [
  { grad: 'linear-gradient(135deg,#8B5CF6,#EC4899)', icon: '✨' },
  { grad: 'linear-gradient(135deg,#6D28D9,#8B5CF6)', icon: '💼' },
  { grad: 'linear-gradient(135deg,#F43F5E,#FB7185)', icon: '🎵' },
  { grad: 'linear-gradient(135deg,#0D9488,#2DD4BF)', icon: '🌿' },
  { grad: 'linear-gradient(135deg,#7C3AED,#14B8A6)', icon: '📖' },
  { grad: 'linear-gradient(135deg,#8B5CF6,#A78BFA)', icon: '📅' },
  { grad: 'linear-gradient(135deg,#EA580C,#F97316)', icon: '🎉' },
  { grad: 'linear-gradient(135deg,#0369A1,#0EA5E9)', icon: '🌊' },
]

export function eventGrad(eventId = '') {
  let h = 0
  for (let i = 0; i < eventId.length; i++) h = ((h << 5) - h + eventId.charCodeAt(i)) | 0
  return EVENT_GRADS[Math.abs(h) % EVENT_GRADS.length]
}

export function isOwnerRole(role = '') {
  const r = role.toLowerCase()
  return r === 'owner' || r === 'организатор' || r === 'organizer'
}
