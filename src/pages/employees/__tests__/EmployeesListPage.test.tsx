import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@/test/testUtils'
import EmployeesListPage from '../EmployeesListPage'
import { employeeService } from '@/services/employee.service'
import { Role } from '@/types'
import type { Employee } from '@/types'

// Mock do employeeService
vi.mock('@/services/employee.service', () => ({
  employeeService: {
    getAll: vi.fn(),
    delete: vi.fn(),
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

// Mock do useAuth
const mockLogout = vi.fn()
vi.mock('@/auth/useAuth', () => ({
  useAuth: () => ({
    logout: mockLogout,
  }),
}))

describe('EmployeesListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Renderização', () => {
    it('deve exibir loading quando estiver carregando', () => {
      // Arrange
      vi.mocked(employeeService.getAll).mockImplementation(
        () => new Promise(() => {}) // Promise que nunca resolve
      )

      // Act
      render(<EmployeesListPage />)

      // Assert
      expect(screen.getByText(/carregando funcionários/i)).toBeInTheDocument()
    })

    it('deve exibir lista de funcionários quando carregar com sucesso', async () => {
      // Arrange
      const mockEmployees: Employee[] = [
        {
          id: '1',
          firstName: 'João',
          lastName: 'Silva',
          email: 'joao@example.com',
          document: '12345678900',
          birthDate: '1990-01-01T00:00:00Z',
          role: Role.Employee,
          phones: ['11999999999'],
          createdAt: '2024-01-01T00:00:00Z',
        },
        {
          id: '2',
          firstName: 'Maria',
          lastName: 'Santos',
          email: 'maria@example.com',
          document: '98765432100',
          birthDate: '1985-05-15T00:00:00Z',
          role: Role.Leader,
          phones: [],
          createdAt: '2024-01-02T00:00:00Z',
        },
      ]

      vi.mocked(employeeService.getAll).mockResolvedValue(mockEmployees)

      // Act
      render(<EmployeesListPage />)

      // Assert
      await waitFor(() => {
        expect(screen.getByText('João Silva')).toBeInTheDocument()
      })
      expect(screen.getByText('Maria Santos')).toBeInTheDocument()
      expect(screen.getByText('joao@example.com')).toBeInTheDocument()
      expect(screen.getByText('maria@example.com')).toBeInTheDocument()
    })

    it('deve exibir mensagem quando não houver funcionários', async () => {
      // Arrange
      vi.mocked(employeeService.getAll).mockResolvedValue([])

      // Act
      render(<EmployeesListPage />)

      // Assert
      await waitFor(() => {
        expect(
          screen.getByText(/nenhum funcionário cadastrado/i)
        ).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando falhar ao carregar', async () => {
      // Arrange
      const error = {
        response: {
          data: { message: 'Erro ao carregar' },
        },
      }
      vi.mocked(employeeService.getAll).mockRejectedValue(error)

      // Act
      render(<EmployeesListPage />)

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/erro ao carregar/i)).toBeInTheDocument()
      })
    })
  })

  describe('Ações', () => {
    it('deve navegar para criar funcionário quando clicar no botão', async () => {
      // Arrange
      vi.mocked(employeeService.getAll).mockResolvedValue([])
      const user = userEvent.setup()

      render(<EmployeesListPage />)

      await waitFor(() => {
        expect(screen.getByText(/novo funcionário/i)).toBeInTheDocument()
      })

      // Act
      const createButton = screen.getByText(/novo funcionário/i)
      await user.click(createButton)

      // Assert
      expect(mockNavigate).toHaveBeenCalledWith('/employees/create')
    })

    it('deve navegar para editar quando clicar no botão de editar', async () => {
      // Arrange
      const mockEmployees: Employee[] = [
        {
          id: '1',
          firstName: 'João',
          lastName: 'Silva',
          email: 'joao@example.com',
          document: '12345678900',
          birthDate: '1990-01-01T00:00:00Z',
          role: Role.Employee,
          phones: [],
          createdAt: '2024-01-01T00:00:00Z',
        },
      ]

      vi.mocked(employeeService.getAll).mockResolvedValue(mockEmployees)
      const user = userEvent.setup()

      render(<EmployeesListPage />)

      await waitFor(() => {
        expect(screen.getByText('João Silva')).toBeInTheDocument()
      })

      // Act
      const editButtons = screen.getAllByTitle(/editar/i)
      await user.click(editButtons[0])

      // Assert
      expect(mockNavigate).toHaveBeenCalledWith('/employees/edit/1')
    })

    it('deve excluir funcionário quando confirmar exclusão', async () => {
      // Arrange
      const mockEmployees: Employee[] = [
        {
          id: '1',
          firstName: 'João',
          lastName: 'Silva',
          email: 'joao@example.com',
          document: '12345678900',
          birthDate: '1990-01-01T00:00:00Z',
          role: Role.Employee,
          phones: [],
          createdAt: '2024-01-01T00:00:00Z',
        },
      ]

      vi.mocked(employeeService.getAll).mockResolvedValue(mockEmployees)
      vi.mocked(employeeService.delete).mockResolvedValue(undefined)
      window.confirm = vi.fn(() => true) // Mock confirm retorna true
      const user = userEvent.setup()

      render(<EmployeesListPage />)

      await waitFor(() => {
        expect(screen.getByText('João Silva')).toBeInTheDocument()
      })

      // Act
      const deleteButtons = screen.getAllByTitle(/excluir/i)
      await user.click(deleteButtons[0])

      // Assert
      await waitFor(() => {
        expect(employeeService.delete).toHaveBeenCalledWith('1')
      })
    })

    it('não deve excluir quando cancelar confirmação', async () => {
      // Arrange
      const mockEmployees: Employee[] = [
        {
          id: '1',
          firstName: 'João',
          lastName: 'Silva',
          email: 'joao@example.com',
          document: '12345678900',
          birthDate: '1990-01-01T00:00:00Z',
          role: Role.Employee,
          phones: [],
          createdAt: '2024-01-01T00:00:00Z',
        },
      ]

      vi.mocked(employeeService.getAll).mockResolvedValue(mockEmployees)
      window.confirm = vi.fn(() => false) // Mock confirm retorna false
      const user = userEvent.setup()

      render(<EmployeesListPage />)

      await waitFor(() => {
        expect(screen.getByText('João Silva')).toBeInTheDocument()
      })

      // Act
      const deleteButtons = screen.getAllByTitle(/excluir/i)
      await user.click(deleteButtons[0])

      // Assert
      expect(employeeService.delete).not.toHaveBeenCalled()
    })

    it('deve fazer logout quando clicar no botão sair', async () => {
      // Arrange
      vi.mocked(employeeService.getAll).mockResolvedValue([])
      const user = userEvent.setup()

      render(<EmployeesListPage />)

      await waitFor(() => {
        expect(screen.getByText(/sair/i)).toBeInTheDocument()
      })

      // Act
      const logoutButton = screen.getByText(/sair/i)
      await user.click(logoutButton)

      // Assert
      expect(mockLogout).toHaveBeenCalled()
    })
  })

  describe('Exibição de dados', () => {
    it('deve exibir badges de cargo corretamente', async () => {
      // Arrange
      const mockEmployees: Employee[] = [
        {
          id: '1',
          firstName: 'João',
          lastName: 'Silva',
          email: 'joao@example.com',
          document: '12345678900',
          birthDate: '1990-01-01T00:00:00Z',
          role: Role.Employee,
          phones: [],
          createdAt: '2024-01-01T00:00:00Z',
        },
        {
          id: '2',
          firstName: 'Maria',
          lastName: 'Santos',
          email: 'maria@example.com',
          document: '98765432100',
          birthDate: '1985-05-15T00:00:00Z',
          role: Role.Director,
          phones: [],
          createdAt: '2024-01-02T00:00:00Z',
        },
      ]

      vi.mocked(employeeService.getAll).mockResolvedValue(mockEmployees)

      // Act
      render(<EmployeesListPage />)

      // Assert
      await waitFor(() => {
        expect(screen.getByText('Funcionário')).toBeInTheDocument()
        expect(screen.getByText('Diretor')).toBeInTheDocument()
      })
    })

    it('deve exibir telefones quando disponíveis', async () => {
      // Arrange
      const mockEmployees: Employee[] = [
        {
          id: '1',
          firstName: 'João',
          lastName: 'Silva',
          email: 'joao@example.com',
          document: '12345678900',
          birthDate: '1990-01-01T00:00:00Z',
          role: Role.Employee,
          phones: ['11999999999', '11888888888'],
          createdAt: '2024-01-01T00:00:00Z',
        },
      ]

      vi.mocked(employeeService.getAll).mockResolvedValue(mockEmployees)

      // Act
      render(<EmployeesListPage />)

      // Assert
      await waitFor(() => {
        expect(screen.getByText('11999999999')).toBeInTheDocument()
        expect(screen.getByText('11888888888')).toBeInTheDocument()
      })
    })
  })
})
