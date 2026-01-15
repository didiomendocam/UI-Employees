import { createContext, useEffect, useState, ReactNode } from 'react'
import { loginRequest } from './auth.service'

type AuthContextType = {
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
}

export const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      setToken(storedToken)
    }
    setLoading(false)
  }, [])

  async function login(email: string, password: string) {
    try {
      const data = await loginRequest(email, password)
      const accessToken = data.accessToken || data.token
      if (accessToken) {
        localStorage.setItem('token', accessToken)
        setToken(accessToken)
      } else {
        throw new Error('Token não recebido')
      }
    } catch (error) {
      throw error
    }
  }

  function logout() {
    localStorage.removeItem('token')
    setToken(null)
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: !!token,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
