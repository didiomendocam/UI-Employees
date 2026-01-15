import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@/test/testUtils'
import CreateEmployeePage from '../CreateEmployeePage'
import { employeeService } from '@/services/employee.service'

// Mock do employeeService
vi.mock('@/services/employee.service', () => ({
  employeeService: {
    create: vi.fn(),
  },
}))

// Mock do useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('CreateEmployeePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve renderizar título e formulário', () => {
    // Act
    render(<CreateEmployeePage />)

    // Assert
    expect(screen.getByText(/novo funcionário/i)).toBeInTheDocument()
    expect(screen.getByText(/cadastre um novo funcionário/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/nome/i)).toBeInTheDocument()
  })

  it('deve navegar para lista quando clicar em voltar', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<CreateEmployeePage />)

    // Act
    const backButton = screen.getByText(/voltar/i)
    await user.click(backButton)

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/employees')
  })

  it('deve criar funcionário e navegar para lista quando submetido com sucesso', async () => {
    // Arrange
    vi.mocked(employeeService.create).mockResolvedValue({ id: 'new-id' })
    const user = userEvent.setup()
    render(<CreateEmployeePage />)

    // Act - Preencher formulário
    await user.type(screen.getByLabelText(/nome/i), 'João')
    await user.type(screen.getByLabelText(/sobrenome/i), 'Silva')
    await user.type(screen.getByLabelText(/email/i), 'joao@example.com')
    await user.type(screen.getByLabelText(/documento/i), '12345678900')
    await user.type(
      screen.getByLabelText(/data de nascimento/i),
      '1990-01-01'
    )
    await user.type(screen.getByLabelText(/senha/i), 'senha123')

    const submitButton = screen.getByRole('button', { name: /salvar/i })
    await user.click(submitButton)

    // Assert
    await waitFor(() => {
      expect(employeeService.create).toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith('/employees')
    })
  })

  it('deve exibir estado de loading durante criação', async () => {
    // Arrange
    let resolveCreate: (value: { id: string }) => void
    const createPromise = new Promise<{ id: string }>((resolve) => {
      resolveCreate = resolve
    })
    vi.mocked(employeeService.create).mockReturnValue(createPromise)

    const user = userEvent.setup()
    render(<CreateEmployeePage />)

    // Act
    await user.type(screen.getByLabelText(/nome/i), 'João')
    await user.type(screen.getByLabelText(/sobrenome/i), 'Silva')
    await user.type(screen.getByLabelText(/email/i), 'joao@example.com')
    await user.type(screen.getByLabelText(/documento/i), '12345678900')
    await user.type(
      screen.getByLabelText(/data de nascimento/i),
      '1990-01-01'
    )
    await user.type(screen.getByLabelText(/senha/i), 'senha123')

    const submitButton = screen.getByRole('button', { name: /salvar/i })
    await user.click(submitButton)

    // Assert - deve mostrar loading
    await waitFor(() => {
      expect(screen.getByText(/salvando/i)).toBeInTheDocument()
    })

    // Finaliza criação
    resolveCreate!({ id: 'new-id' })
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled()
    })
  })
})
