import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@/test/testUtils'
import LoginPage from '../LoginPage'
import * as authService from '@/auth/auth.service'

// Mock do useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock do serviço de autenticação
vi.mock('@/auth/auth.service', () => ({
  loginRequest: vi.fn(),
}))

// Mock do useAuth
const mockLogin = vi.fn()
vi.mock('@/auth/useAuth', () => ({
  useAuth: () => ({
    login: mockLogin,
  }),
}))

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockNavigate.mockClear()
  })

  it('deve renderizar o formulário de login corretamente', () => {
    // Act
    render(<LoginPage />)

    // Assert
    expect(screen.getByText('UI Employees')).toBeInTheDocument()
    expect(screen.getByText('Sistema de Gestão de Funcionários')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /entrar/i })).toBeInTheDocument()
  })

  it('deve permitir preencher email e senha', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<LoginPage />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/senha/i)

    // Act
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')

    // Assert
    expect(emailInput).toHaveValue('test@example.com')
    expect(passwordInput).toHaveValue('password123')
  })

  it('deve fazer login quando formulário for submetido com credenciais válidas', async () => {
    // Arrange
    const user = userEvent.setup()
    mockLogin.mockResolvedValue(undefined)

    render(<LoginPage />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/senha/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Act
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    // Assert
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123')
    })

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
  })

  it('deve exibir mensagem de erro quando login falhar', async () => {
    // Arrange
    const user = userEvent.setup()
    const errorMessage = 'Credenciais inválidas.'
    mockLogin.mockRejectedValue(new Error(errorMessage))

    render(<LoginPage />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/senha/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Act
    await user.type(emailInput, 'invalid@example.com')
    await user.type(passwordInput, 'wrongpassword')
    await user.click(submitButton)

    // Assert
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument()
    })
  })

  it('deve exibir estado de loading durante o login', async () => {
    // Arrange
    const user = userEvent.setup()
    let resolveLogin: () => void
    const loginPromise = new Promise<void>((resolve) => {
      resolveLogin = resolve
    })
    mockLogin.mockReturnValue(loginPromise)

    render(<LoginPage />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/senha/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Act
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    // Assert - deve mostrar estado de loading
    await waitFor(() => {
      expect(screen.getByText(/entrando/i)).toBeInTheDocument()
    })
    expect(submitButton).toBeDisabled()

    // Finaliza o login
    resolveLogin!()
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled()
    })
  })

  it('deve validar que email é obrigatório', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<LoginPage />)

    const passwordInput = screen.getByLabelText(/senha/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Act
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    // Assert - HTML5 validation deve impedir submissão
    const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement
    expect(emailInput.validity.valueMissing).toBe(true)
  })

  it('deve validar que senha é obrigatória', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<LoginPage />)

    const emailInput = screen.getByLabelText(/email/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Act
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)

    // Assert - HTML5 validation deve impedir submissão
    const passwordInput = screen.getByLabelText(/senha/i) as HTMLInputElement
    expect(passwordInput.validity.valueMissing).toBe(true)
  })

  it('deve limpar mensagem de erro ao tentar login novamente', async () => {
    // Arrange
    const user = userEvent.setup()
    mockLogin
      .mockRejectedValueOnce(new Error('Erro primeiro'))
      .mockResolvedValueOnce(undefined)

    render(<LoginPage />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/senha/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Act - Primeira tentativa (erro)
    await user.type(emailInput, 'invalid@example.com')
    await user.type(passwordInput, 'wrongpassword')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Erro primeiro')).toBeInTheDocument()
    })

    // Segunda tentativa (sucesso)
    await user.clear(emailInput)
    await user.clear(passwordInput)
    await user.type(emailInput, 'valid@example.com')
    await user.type(passwordInput, 'correctpassword')
    await user.click(submitButton)

    // Assert
    await waitFor(() => {
      expect(screen.queryByText('Erro primeiro')).not.toBeInTheDocument()
    })
  })
})
