import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { apiGetUsersInfo } from '../api/client'

const AuthContext = createContext(null)

function decodeJWT(token) {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const fetchUserInfo = useCallback(async (t) => {
    const claims = decodeJWT(t)
    if (!claims?.user_id) return
    try {
      const res = await apiGetUsersInfo([claims.user_id])
      const user = res.data?.users?.[claims.user_id]
      if (user) {
        const u = { id: user.id, name: user.name, login: user.login }
        setCurrentUser(u)
        localStorage.setItem('user', JSON.stringify(u))
      }
    } catch {
      // non-critical — just won't show user name in navbar
    }
  }, [])

  useEffect(() => {
    if (token && !currentUser) fetchUserInfo(token)
  }, [token, currentUser, fetchUserInfo])

  const saveToken = async (t) => {
    localStorage.setItem('token', t)
    setToken(t)
    setCurrentUser(null)
    localStorage.removeItem('user')
    await fetchUserInfo(t)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setCurrentUser(null)
  }

  const getUserId = () => {
    if (!token) return null
    return decodeJWT(token)?.user_id ?? null
  }

  return (
    <AuthContext.Provider value={{ token, currentUser, isAuth: !!token, saveToken, logout, getUserId }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
