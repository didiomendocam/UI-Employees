import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from '../AuthContext'
import * as authService from '../auth.service'

// Mock do serviço de autenticação
vi.mock('../auth.service', () => ({
  loginRequest: vi.fn(),
}))

// Wrapper para incluir BrowserRouter
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    <AuthProvider>{children}</AuthProvider>
  </BrowserRouter>
)

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('AuthProvider', () => {
    it('deve inicializar sem token quando não houver token no localStorage', () => {
      // Arrange & Act
      const { result } = renderHook(() => useAuth(), {
        wrapper,
      })

      // Assert
      expect(result.current.token).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })

    it('deve inicializar com token quando houver token no localStorage', async () => {
      // Arrange
      const storedToken = 'stored-token-123'
      localStorage.setItem('token', storedToken)

      // Act
      const { result } = renderHook(() => useAuth(), {
        wrapper,
      })

      // Assert
      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })
      expect(result.current.token).toBe(storedToken)
      expect(result.current.isAuthenticated).toBe(true)
    })

    it('deve fazer login e armazenar token no localStorage', async () => {
      // Arrange
      const mockResponse = {
        accessToken: 'new-token-456',
        expiresIn: 3600,
      }

      vi.mocked(authService.loginRequest).mockResolvedValue(mockResponse)

      // Act
      const { result } = renderHook(() => useAuth(), {
        wrapper,
      })

      await act(async () => {
        await result.current.login('test@example.com', 'password123')
      })

      // Assert
      expect(authService.loginRequest).toHaveBeenCalledWith(
        'test@example.com',
        'password123'
      )
      expect(result.current.token).toBe('new-token-456')
      expect(result.current.isAuthenticated).toBe(true)
      expect(localStorage.getItem('token')).toBe('new-token-456')
      expect(localStorage.getItem('tokenExpiration')).toBeTruthy()
    })

    it('deve lançar erro quando login falhar', async () => {
      // Arrange
      const error = new Error('Credenciais inválidas.')
      vi.mocked(authService.loginRequest).mockRejectedValue(error)

      // Act
      const { result } = renderHook(() => useAuth(), {
        wrapper,
      })

      // Assert
      await act(async () => {
        await expect(
          result.current.login('test@example.com', 'wrongpassword')
        ).rejects.toThrow('Credenciais inválidas.')
      })

      expect(result.current.token).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })

    it('deve fazer logout e remover token', async () => {
      // Arrange
      const token = 'token-to-remove'
      localStorage.setItem('token', token)

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })

      await waitFor(() => {
        expect(result.current.token).toBe(token)
      })

      // Act
      act(() => {
        result.current.logout()
      })

      // Assert
      expect(result.current.token).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
      expect(localStorage.getItem('token')).toBeNull()
    })

    it('deve lançar erro quando token não for recebido', async () => {
      // Arrange
      const mockResponse = {
        accessToken: '',
        expiresIn: 3600,
      }

      vi.mocked(authService.loginRequest).mockResolvedValue(mockResponse)

      // Act
      const { result } = renderHook(() => useAuth(), {
        wrapper,
      })

      // Assert
      await act(async () => {
        await expect(
          result.current.login('test@example.com', 'password')
        ).rejects.toThrow('Token não recebido do servidor')
      })
    })
  })
})
