import { createContext, useContext, useState, useEffect } from 'react'
import { login as apiLogin, register as apiRegister } from '../services/api'

const AuthContext = createContext(null)

/**
 * AuthProvider — uygulama genelinde kullanıcı oturumunu yönetir.
 * JWT token ve kullanıcı bilgisini localStorage'da saklar.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Sayfa yenilendiğinde localStorage'dan oturumu geri yükle
  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const data = await apiLogin(email, password)
    // Backend AuthResponse: { token, refreshToken, email, fullName, role }
    localStorage.setItem('token', data.token)
    if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken)
    }
    const userData = { email: data.email, fullName: data.fullName, role: data.role }
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return data
  }

  const register = async (email, password, fullName) => {
    const data = await apiRegister(email, password, fullName)
    localStorage.setItem('token', data.token)
    if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken)
    }
    const userData = { email: data.email, fullName: data.fullName, role: data.role }
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
