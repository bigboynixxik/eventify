import axios from 'axios'

// Empty baseURL so Vite proxy handles routing in dev; nginx handles it in prod Docker
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// ── Auth ──────────────────────────────────────────────────────
export const apiLogin = (email, password) =>
  api.post('/login', { email, password })

export const apiRegister = (email, login, name, password) =>
  api.post('/register', { email, login, name, password })

export const apiGetUserByLogin = (login) =>
  api.get(`/users/${login}`)

export const apiGetUsersInfo = (userIds) =>
  api.post('/users/info', { user_ids: userIds })

export const apiGetTelegramLink = () =>
  api.post('/users/telegram_link')

// ── Events ────────────────────────────────────────────────────
export const apiListEvents = (params = {}) =>
  api.get('/events', { params })

export const apiListMyEvents = () =>
  api.get('/events/my')

export const apiGetEvent = (eventId) =>
  api.get(`/events/${eventId}`)

export const apiCreateEvent = (data) =>
  api.post('/events', data)

export const apiUpdateEvent = (eventId, data) =>
  api.patch(`/events/${eventId}`, data)

export const apiCancelEvent = (eventId) =>
  api.delete(`/events/${eventId}`)

// ── Interaction ───────────────────────────────────────────────
export const apiJoinEvent = (eventCode) =>
  api.post('/events/join', { event_code: eventCode })

export const apiLeaveEvent = (eventId) =>
  api.post(`/events/${eventId}/leave`)

export const apiCreateInviteLink = (eventId, inviteType, expiresAt) =>
  api.post(`/events/${eventId}/invites`, { invite_type: inviteType, expires_at: expiresAt })

// ── Participants ──────────────────────────────────────────────
export const apiGetParticipants = (eventId) =>
  api.get(`/events/${eventId}/participants`)

export const apiRemoveParticipant = (eventId, participantId) =>
  api.delete(`/events/${eventId}/participants/${participantId}`)

// ── Checklist ─────────────────────────────────────────────────
export const apiGetChecklist = (eventId) =>
  api.get(`/events/${eventId}/checklist`)

export const apiAddChecklistItem = (eventId, title, quantity, unit) =>
  api.post(`/events/${eventId}/checklist`, { title, quantity, unit })

export const apiRemoveChecklistItem = (eventId, itemId) =>
  api.delete(`/events/${eventId}/checklist/${itemId}`)

export const apiMarkItemPurchased = (eventId, itemId, isPurchased, buyerId) =>
  api.post(`/events/${eventId}/checklist/${itemId}/purchase`, {
    is_purchased: isPurchased,
    buyer_id: buyerId || null,
  })
