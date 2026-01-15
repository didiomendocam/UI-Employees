import api from '@/shared/api'
import { mockService, isBackendOffline } from './mock.service'
import type { Employee, CreateEmployeeRequest, UpdateEmployeeRequest } from '@/types'

/**
 * Serviço para gerenciamento de funcionários
 * Utiliza a camada de Application da arquitetura hexagonal do backend
 * Se o backend estiver offline, usa serviço mockado com dados em localStorage
 */

export const employeeService = {
  /**
   * Busca todos os funcionários
   */
  async getAll(): Promise<Employee[]> {
    try {
      const response = await api.get<Employee[]>('/employees')
      return response.data
    } catch (error: any) {
      if (isBackendOffline(error)) {
        console.warn('Backend offline, usando dados mockados')
        return await mockService.getAllEmployees()
      }
      throw error
    }
  },

  /**
   * Busca um funcionário por ID
   */
  async getById(id: string): Promise<Employee> {
    try {
      const response = await api.get<Employee>(`/employees/${id}`)
      return response.data
    } catch (error: any) {
      if (isBackendOffline(error)) {
        console.warn('Backend offline, usando dados mockados')
        return await mockService.getEmployeeById(id)
      }
      throw error
    }
  },

  /**
   * Cria um novo funcionário
   */
  async create(data: CreateEmployeeRequest): Promise<{ id: string }> {
    try {
      const response = await api.post<{ id: string }>('/employees', data)
      return response.data
    } catch (error: any) {
      if (isBackendOffline(error)) {
        console.warn('Backend offline, usando dados mockados')
        return await mockService.createEmployee(data)
      }
      throw error
    }
  },

  /**
   * Atualiza um funcionário existente
   */
  async update(id: string, data: UpdateEmployeeRequest): Promise<void> {
    try {
      await api.put(`/employees/${id}`, data)
    } catch (error: any) {
      if (isBackendOffline(error)) {
        console.warn('Backend offline, usando dados mockados')
        return await mockService.updateEmployee(id, data)
      }
      throw error
    }
  },

  /**
   * Deleta um funcionário
   */
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/employees/${id}`)
    } catch (error: any) {
      if (isBackendOffline(error)) {
        console.warn('Backend offline, usando dados mockados')
        return await mockService.deleteEmployee(id)
      }
      throw error
    }
  },
}
