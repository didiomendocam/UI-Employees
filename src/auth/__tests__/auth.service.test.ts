import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginRequest, LoginResponse } from '../auth.service'
import api from '@/shared/api'

// Mock do axios/api
vi.mock('@/shared/api', () => {
  return {
    default: {
      post: vi.fn(),
    },
  }
})

describe('auth.service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('loginRequest', () => {
    it('deve retornar accessToken e expiresIn quando login for bem-sucedido', async () => {
      // Arrange
      const mockResponse: LoginResponse = {
        accessToken: 'mock-token-123',
        expiresIn: 3600,
      }

      vi.mocked(api.post).mockResolvedValue({
        data: mockResponse,
      } as any)

      // Act
      const result = await loginRequest('test@example.com', 'password123')

      // Assert
      expect(result).toEqual(mockResponse)
      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result.accessToken).toBe('mock-token-123')
      expect(result.expiresIn).toBe(3600)
    })

    it('deve lançar erro quando credenciais forem inválidas (401)', async () => {
      // Arrange
      const errorResponse = {
        response: {
          status: 401,
          data: {
            message: 'Credenciais inválidas.',
          },
        },
      }

      vi.mocked(api.post).mockRejectedValue(errorResponse)

      // Act & Assert
      await expect(
        loginRequest('invalid@example.com', 'wrongpassword')
      ).rejects.toThrow('Credenciais inválidas.')

      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'invalid@example.com',
        password: 'wrongpassword',
      })
    })

    it('deve lançar erro genérico quando não houver mensagem específica', async () => {
      // Arrange
      const errorResponse = {
        response: {
          status: 401,
          data: {},
        },
      }

      vi.mocked(api.post).mockRejectedValue(errorResponse)

      // Act & Assert
      await expect(
        loginRequest('test@example.com', 'password')
      ).rejects.toThrow('Credenciais inválidas.')
    })

    it('deve propagar outros erros que não sejam 401', async () => {
      // Arrange
      const errorResponse = {
        response: {
          status: 500,
          data: {
            message: 'Erro interno do servidor',
          },
        },
      }

      vi.mocked(api.post).mockRejectedValue(errorResponse)

      // Act & Assert
      await expect(
        loginRequest('test@example.com', 'password')
      ).rejects.toEqual(errorResponse)
    })

    it('deve propagar erros de rede', async () => {
      // Arrange
      const networkError = new Error('Network Error')
      vi.mocked(api.post).mockRejectedValue(networkError)

      // Act & Assert
      await expect(
        loginRequest('test@example.com', 'password')
      ).rejects.toThrow('Network Error')
    })
  })
})
