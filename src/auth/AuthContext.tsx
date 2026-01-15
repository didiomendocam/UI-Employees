import { createContext, useEffect, useState, ReactNode } from 'react'
import { loginRequest } from './auth.service'
import { mockService } from '@/services/mock.service'
import toast from 'react-hot-toast'

type AuthContextType = {
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
  isMockMode?: boolean
}

export const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [isMockMode, setIsMockMode] = useState(false)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      // Verifica se é token mockado
      const isMock = mockService.isMockTokenValid(storedToken)
      setIsMockMode(isMock)
      setToken(storedToken)
    }
    setLoading(false)
  }, [])

  async function login(email: string, password: string) {
    try {
      const data = await loginRequest(email, password)
      if (data.accessToken) {
        // Armazena o token no localStorage
        localStorage.setItem('token', data.accessToken)
        // Opcional: armazenar também o tempo de expiração se necessário
        if (data.expiresIn) {
          const expirationTime = Date.now() + data.expiresIn * 1000
          localStorage.setItem('tokenExpiration', expirationTime.toString())
        }
        
        // Verifica se é token mockado
        const isMock = mockService.isMockTokenValid(data.accessToken)
        setIsMockMode(isMock)
        
        setToken(data.accessToken)
      } else {
        throw new Error('Token não recebido do servidor')
      }
    } catch (error) {
      throw error
    }
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('tokenExpiration')
    setToken(null)
    setIsMockMode(false)
    toast.success('Logout realizado com sucesso!')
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
        isMockMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
