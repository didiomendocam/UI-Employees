import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { render } from '@/test/testUtils'
import ProtectedRoute from '../ProtectedRoute'
import * as useAuthModule from '@/auth/useAuth'

// Mock do useAuth
const mockUseAuth = vi.fn()
vi.mock('@/auth/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}))

// Mock do Navigate
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => (
      <div data-testid="navigate">Redirecting to {to}</div>
    ),
  }
})

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve renderizar children quando usuário estiver autenticado', () => {
    // Arrange
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      loading: false,
    })

    // Act
    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Assert
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
    expect(screen.queryByTestId('navigate')).not.toBeInTheDocument()
  })

  it('deve redirecionar para /login quando usuário não estiver autenticado', () => {
    // Arrange
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      loading: false,
    })

    // Act
    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Assert
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    expect(screen.getByTestId('navigate')).toBeInTheDocument()
    expect(screen.getByText(/redirecting to \/login/i)).toBeInTheDocument()
  })

  it('deve exibir loading spinner quando estiver verificando autenticação', () => {
    // Arrange
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      loading: true,
    })

    // Act
    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Assert
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    expect(screen.queryByTestId('navigate')).not.toBeInTheDocument()
    // Verifica se há um elemento com classe de loading
    const loadingContainer = document.querySelector('.loading-container')
    expect(loadingContainer).toBeInTheDocument()
  })

  it('deve renderizar children após loading quando autenticado', async () => {
    // Arrange
    const { rerender } = render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Simula loading inicial
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      loading: true,
    })
    rerender(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()

    // Simula autenticação após loading
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      loading: false,
    })
    rerender(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Assert
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('deve redirecionar após loading quando não autenticado', async () => {
    // Arrange
    const { rerender } = render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Simula loading inicial
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      loading: true,
    })
    rerender(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Simula não autenticado após loading
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      loading: false,
    })
    rerender(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    // Assert
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    expect(screen.getByTestId('navigate')).toBeInTheDocument()
  })
})
