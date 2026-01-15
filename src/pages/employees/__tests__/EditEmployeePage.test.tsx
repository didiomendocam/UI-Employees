import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@/test/testUtils'
import EditEmployeePage from '../EditEmployeePage'
import { employeeService } from '@/services/employee.service'
import { Role } from '@/types'
import type { Employee } from '@/types'

// Mock do employeeService
vi.mock('@/services/employee.service', () => ({
  employeeService: {
    getById: vi.fn(),
    update: vi.fn(),
  },
}))

// Mock do useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: '1' }),
  }
})

describe('EditEmployeePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve exibir loading ao carregar funcionário', () => {
    // Arrange
    vi.mocked(employeeService.getById).mockImplementation(
      () => new Promise(() => {}) // Promise que nunca resolve
    )

    // Act
    render(<EditEmployeePage />)

    // Assert
    expect(screen.getByText(/carregando funcionário/i)).toBeInTheDocument()
  })

  it('deve renderizar formulário com dados do funcionário quando carregado', async () => {
    // Arrange
    const mockEmployee: Employee = {
      id: '1',
      firstName: 'João',
      lastName: 'Silva',
      email: 'joao@example.com',
      document: '12345678900',
      birthDate: '1990-01-01T00:00:00Z',
      role: Role.Leader,
      phones: ['11999999999'],
      createdAt: '2024-01-01T00:00:00Z',
    }

    vi.mocked(employeeService.getById).mockResolvedValue(mockEmployee)

    // Act
    render(<EditEmployeePage />)

    // Assert
    await waitFor(() => {
      expect(screen.getByDisplayValue('João')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Silva')).toBeInTheDocument()
      expect(screen.getByDisplayValue('joao@example.com')).toBeInTheDocument()
    })
    expect(screen.queryByLabelText(/senha/i)).not.toBeInTheDocument()
  })

  it('deve exibir erro quando funcionário não for encontrado', async () => {
    // Arrange
    const error = {
      response: {
        status: 404,
        data: { message: 'Employee not found.' },
      },
    }
    vi.mocked(employeeService.getById).mockRejectedValue(error)

    // Act
    render(<EditEmployeePage />)

    // Assert
    await waitFor(() => {
      expect(screen.getByText(/erro ao carregar funcionário/i)).toBeInTheDocument()
    })
  })

  it('deve navegar para lista quando clicar em voltar', async () => {
    // Arrange
    const mockEmployee: Employee = {
      id: '1',
      firstName: 'João',
      lastName: 'Silva',
      email: 'joao@example.com',
      document: '12345678900',
      birthDate: '1990-01-01T00:00:00Z',
      role: Role.Employee,
      phones: [],
      createdAt: '2024-01-01T00:00:00Z',
    }

    vi.mocked(employeeService.getById).mockResolvedValue(mockEmployee)
    const user = userEvent.setup()

    render(<EditEmployeePage />)

    await waitFor(() => {
      expect(screen.getByText(/voltar/i)).toBeInTheDocument()
    })

    // Act
    const backButton = screen.getByText(/voltar/i)
    await user.click(backButton)

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/employees')
  })

  it('deve atualizar funcionário e navegar para lista quando submetido com sucesso', async () => {
    // Arrange
    const mockEmployee: Employee = {
      id: '1',
      firstName: 'João',
      lastName: 'Silva',
      email: 'joao@example.com',
      document: '12345678900',
      birthDate: '1990-01-01T00:00:00Z',
      role: Role.Employee,
      phones: [],
      createdAt: '2024-01-01T00:00:00Z',
    }

    vi.mocked(employeeService.getById).mockResolvedValue(mockEmployee)
    vi.mocked(employeeService.update).mockResolvedValue(undefined)
    const user = userEvent.setup()

    render(<EditEmployeePage />)

    await waitFor(() => {
      expect(screen.getByDisplayValue('João')).toBeInTheDocument()
    })

    // Act - Alterar nome
    const firstNameInput = screen.getByDisplayValue('João')
    await user.clear(firstNameInput)
    await user.type(firstNameInput, 'José')

    const submitButton = screen.getByRole('button', { name: /salvar/i })
    await user.click(submitButton)

    // Assert
    await waitFor(() => {
      expect(employeeService.update).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({
          firstName: 'José',
        })
      )
      expect(mockNavigate).toHaveBeenCalledWith('/employees')
    })
  })

  it('deve exibir estado de loading durante atualização', async () => {
    // Arrange
    const mockEmployee: Employee = {
      id: '1',
      firstName: 'João',
      lastName: 'Silva',
      email: 'joao@example.com',
      document: '12345678900',
      birthDate: '1990-01-01T00:00:00Z',
      role: Role.Employee,
      phones: [],
      createdAt: '2024-01-01T00:00:00Z',
    }

    let resolveUpdate: () => void
    const updatePromise = new Promise<void>((resolve) => {
      resolveUpdate = resolve
    })

    vi.mocked(employeeService.getById).mockResolvedValue(mockEmployee)
    vi.mocked(employeeService.update).mockReturnValue(updatePromise)
    const user = userEvent.setup()

    render(<EditEmployeePage />)

    await waitFor(() => {
      expect(screen.getByDisplayValue('João')).toBeInTheDocument()
    })

    // Act
    const submitButton = screen.getByRole('button', { name: /salvar/i })
    await user.click(submitButton)

    // Assert - deve mostrar loading
    await waitFor(() => {
      expect(screen.getByText(/salvando/i)).toBeInTheDocument()
    })

    // Finaliza atualização
    resolveUpdate!()
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled()
    })
  })
})
