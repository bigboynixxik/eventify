import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
        display: 'flex', flexDirection: 'column', gap: 10,
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: t.type === 'error' ? '#FFF1F2'
              : t.type === 'success' ? '#F0FDF4'
              : '#1C1917',
            color: t.type === 'error' ? '#BE123C'
              : t.type === 'success' ? '#15803D'
              : '#FDFCFB',
            border: t.type === 'error' ? '1px solid #FECDD3'
              : t.type === 'success' ? '1px solid #BBF7D0'
              : '1px solid #44403C',
            borderRadius: 12, padding: '12px 18px',
            fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500,
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            maxWidth: 320, pointerEvents: 'auto',
            animation: 'slideInToast 200ms ease-out',
          }}>
            {t.message}
          </div>
        ))}
      </div>
      <style>{`
        @keyframes slideInToast {
          from { transform: translateX(20px); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)
