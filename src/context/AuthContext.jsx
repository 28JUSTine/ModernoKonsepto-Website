import { createContext, useContext, useEffect, useState } from 'react'
import { apiGet, apiPost } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiGet('/api/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(body) {
    const next = await apiPost('/api/auth/login', body)
    setUser(next)
    return next
  }

  async function signup(body) {
    const next = await apiPost('/api/auth/signup', body)
    setUser(next)
    return next
  }

  async function logout() {
    await apiPost('/api/auth/logout', {})
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, login, signup, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
