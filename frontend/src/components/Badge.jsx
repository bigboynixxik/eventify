export default function Badge({ children, bg, color, dot, style: s }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 999,
      background: bg, color,
      fontSize: 12, fontWeight: 600,
      fontFamily: 'var(--font-body)',
      lineHeight: 1.5, whiteSpace: 'nowrap',
      ...s,
    }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, flexShrink: 0 }} />}
      {children}
    </span>
  )
}

const STATUS = {
  active:    { label: 'Активно',   bg: '#F0FDF4', color: '#15803D', dot: '#22C55E' },
  draft:     { label: 'Черновик',  bg: '#F5F3FF', color: '#6D28D9', dot: '#A78BFA' },
  cancelled: { label: 'Отменено',  bg: '#FFF1F2', color: '#BE123C', dot: '#F43F5E' },
  completed: { label: 'Завершено', bg: '#F5F5F4', color: '#57534E', dot: '#A8A29E' },
}

const PART_STATUS = {
  confirmed: { label: 'Идёт',      bg: '#F0FDF4', color: '#15803D', dot: '#22C55E' },
  invited:   { label: 'Приглашён', bg: '#F5F3FF', color: '#6D28D9', dot: '#A78BFA' },
  declined:  { label: 'Отказался', bg: '#FFF1F2', color: '#BE123C', dot: '#F43F5E' },
  maybe:     { label: 'Возможно',  bg: '#FFFBEB', color: '#B45309', dot: '#F59E0B' },
}

export function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.draft
  return <Badge bg={s.bg} color={s.color} dot={s.dot}>{s.label}</Badge>
}

export function ParticipantStatusBadge({ status }) {
  const s = PART_STATUS[status] || PART_STATUS.invited
  return <Badge bg={s.bg} color={s.color} dot={s.dot}>{s.label}</Badge>
}
