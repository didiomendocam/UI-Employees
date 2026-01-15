import { describe, it, expect, vi, beforeEach } from 'vitest'
import { employeeService } from '../employee.service'
import type { Employee, CreateEmployeeRequest, UpdateEmployeeRequest } from '@/types'
import { Role } from '@/types'
import api from '@/shared/api'

// Mock do api
vi.mock('@/shared/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('employee.service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getAll', () => {
    it('deve retornar lista de funcionários quando a requisição for bem-sucedida', async () => {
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
      ]

      vi.mocked(api.get).mockResolvedValue({
        data: mockEmployees,
      } as any)

      // Act
      const result = await employeeService.getAll()

      // Assert
      expect(result).toEqual(mockEmployees)
      expect(api.get).toHaveBeenCalledWith('/employees')
    })

    it('deve lançar erro quando a requisição falhar', async () => {
      // Arrange
      const error = new Error('Network Error')
      vi.mocked(api.get).mockRejectedValue(error)

      // Act & Assert
      await expect(employeeService.getAll()).rejects.toThrow('Network Error')
    })
  })

  describe('getById', () => {
    it('deve retornar funcionário quando encontrado', async () => {
      // Arrange
      const mockEmployee: Employee = {
        id: '1',
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao@example.com',
        document: '12345678900',
        birthDate: '1990-01-01T00:00:00Z',
        role: Role.Employee,
        phones: ['11999999999'],
        createdAt: '2024-01-01T00:00:00Z',
      }

      vi.mocked(api.get).mockResolvedValue({
        data: mockEmployee,
      } as any)

      // Act
      const result = await employeeService.getById('1')

      // Assert
      expect(result).toEqual(mockEmployee)
      expect(api.get).toHaveBeenCalledWith('/employees/1')
    })

    it('deve lançar erro quando funcionário não for encontrado', async () => {
      // Arrange
      const error = {
        response: {
          status: 404,
          data: { message: 'Employee not found.' },
        },
      }
      vi.mocked(api.get).mockRejectedValue(error)

      // Act & Assert
      await expect(employeeService.getById('999')).rejects.toEqual(error)
    })
  })

  describe('create', () => {
    it('deve criar funcionário e retornar ID quando bem-sucedido', async () => {
      // Arrange
      const createRequest: CreateEmployeeRequest = {
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao@example.com',
        document: '12345678900',
        birthDate: '1990-01-01T00:00:00Z',
        role: Role.Employee,
        password: 'senha123',
        phones: ['11999999999'],
      }

      const mockResponse = { id: 'new-id-123' }

      vi.mocked(api.post).mockResolvedValue({
        data: mockResponse,
      } as any)

      // Act
      const result = await employeeService.create(createRequest)

      // Assert
      expect(result).toEqual(mockResponse)
      expect(api.post).toHaveBeenCalledWith('/employees', createRequest)
    })

    it('deve lançar erro quando criação falhar', async () => {
      // Arrange
      const createRequest: CreateEmployeeRequest = {
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao@example.com',
        document: '12345678900',
        birthDate: '1990-01-01T00:00:00Z',
        role: Role.Employee,
        password: 'senha123',
      }

      const error = {
        response: {
          status: 400,
          data: { message: 'Invalid data' },
        },
      }

      vi.mocked(api.post).mockRejectedValue(error)

      // Act & Assert
      await expect(employeeService.create(createRequest)).rejects.toEqual(error)
    })
  })

  describe('update', () => {
    it('deve atualizar funcionário quando bem-sucedido', async () => {
      // Arrange
      const updateRequest: UpdateEmployeeRequest = {
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao@example.com',
        document: '12345678900',
        birthDate: '1990-01-01T00:00:00Z',
        role: Role.Leader,
        phones: ['11999999999'],
      }

      vi.mocked(api.put).mockResolvedValue({} as any)

      // Act
      await employeeService.update('1', updateRequest)

      // Assert
      expect(api.put).toHaveBeenCalledWith('/employees/1', updateRequest)
    })

    it('deve lançar erro quando atualização falhar', async () => {
      // Arrange
      const updateRequest: UpdateEmployeeRequest = {
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao@example.com',
        document: '12345678900',
        birthDate: '1990-01-01T00:00:00Z',
        role: Role.Employee,
      }

      const error = {
        response: {
          status: 404,
          data: { message: 'Employee not found.' },
        },
      }

      vi.mocked(api.put).mockRejectedValue(error)

      // Act & Assert
      await expect(employeeService.update('999', updateRequest)).rejects.toEqual(
        error
      )
    })
  })

  describe('delete', () => {
    it('deve deletar funcionário quando bem-sucedido', async () => {
      // Arrange
      vi.mocked(api.delete).mockResolvedValue({} as any)

      // Act
      await employeeService.delete('1')

      // Assert
      expect(api.delete).toHaveBeenCalledWith('/employees/1')
    })

    it('deve lançar erro quando exclusão falhar', async () => {
      // Arrange
      const error = {
        response: {
          status: 404,
          data: { message: 'Employee not found.' },
        },
      }

      vi.mocked(api.delete).mockRejectedValue(error)

      // Act & Assert
      await expect(employeeService.delete('999')).rejects.toEqual(error)
    })
  })
})
