import type { Employee, CreateEmployeeRequest, UpdateEmployeeRequest } from '@/types'
import { Role } from '@/types'

/**
 * Serviço de Mock/Fallback para quando o backend estiver offline
 * Utiliza localStorage para persistência dos dados
 */

const STORAGE_KEY = 'ui-employees-mock-data'
const AUTH_STORAGE_KEY = 'ui-employees-mock-auth'

// Usuário padrão para login quando backend estiver offline
export const DEFAULT_USER = {
  email: 'admin@example.com',
  password: 'admin123',
  name: 'Administrador',
}

interface MockAuthData {
  token: string
  expiresIn: number
}

interface MockStorageData {
  employees: Employee[]
  lastId: number
}

/**
 * Inicializa dados mockados se não existirem
 */
function initializeMockData(): MockStorageData {
  const existing = localStorage.getItem(STORAGE_KEY)
  if (existing) {
    return JSON.parse(existing)
  }

  // Dados iniciais mockados
  const initialData: MockStorageData = {
    employees: [
      {
        id: '1',
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao.silva@example.com',
        document: '12345678900',
        birthDate: '1990-01-15T00:00:00Z',
        role: Role.Employee,
        phones: ['11999999999'],
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        firstName: 'Maria',
        lastName: 'Santos',
        email: 'maria.santos@example.com',
        document: '98765432100',
        birthDate: '1985-05-20T00:00:00Z',
        role: Role.Leader,
        phones: ['11888888888', '11777777777'],
        createdAt: new Date().toISOString(),
      },
      {
        id: '3',
        firstName: 'Carlos',
        lastName: 'Oliveira',
        email: 'carlos.oliveira@example.com',
        document: '11122233344',
        birthDate: '1980-10-10T00:00:00Z',
        role: Role.Director,
        phones: ['11666666666'],
        createdAt: new Date().toISOString(),
      },
    ],
    lastId: 3,
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData))
  return initialData
}

/**
 * Obtém dados do storage
 */
function getStorageData(): MockStorageData {
  return initializeMockData()
}

/**
 * Salva dados no storage
 */
function saveStorageData(data: MockStorageData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

/**
 * Gera um novo ID
 */
function generateId(lastId: number): string {
  return String(lastId + 1)
}

export const mockService = {
  /**
   * Autenticação mockada
   */
  async login(email: string, password: string): Promise<{ accessToken: string; expiresIn: number }> {
    // Simula delay de rede
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Verifica credenciais padrão
    if (email === DEFAULT_USER.email && password === DEFAULT_USER.password) {
      const token = `mock-token-${Date.now()}`
      const authData: MockAuthData = {
        token,
        expiresIn: 3600,
      }
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData))
      return {
        accessToken: token,
        expiresIn: 3600,
      }
    }

    throw new Error('Credenciais inválidas.')
  },

  /**
   * Verifica se token mockado é válido
   */
  isMockTokenValid(token: string): boolean {
    const authData = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!authData) return false

    try {
      const parsed: MockAuthData = JSON.parse(authData)
      return parsed.token === token
    } catch {
      return false
    }
  },

  /**
   * Lista todos os funcionários
   */
  async getAllEmployees(): Promise<Employee[]> {
    // Simula delay de rede
    await new Promise((resolve) => setTimeout(resolve, 300))

    const data = getStorageData()
    return data.employees.map((emp) => ({
      ...emp,
      fullName: `${emp.firstName} ${emp.lastName}`,
    }))
  },

  /**
   * Busca funcionário por ID
   */
  async getEmployeeById(id: string): Promise<Employee> {
    // Simula delay de rede
    await new Promise((resolve) => setTimeout(resolve, 200))

    const data = getStorageData()
    const employee = data.employees.find((emp) => emp.id === id)

    if (!employee) {
      throw new Error('Employee not found.')
    }

    return {
      ...employee,
      fullName: `${employee.firstName} ${employee.lastName}`,
    }
  },

  /**
   * Cria novo funcionário
   */
  async createEmployee(request: CreateEmployeeRequest): Promise<{ id: string }> {
    // Simula delay de rede
    await new Promise((resolve) => setTimeout(resolve, 400))

    const data = getStorageData()
    const newId = generateId(data.lastId)

    const newEmployee: Employee = {
      id: newId,
      firstName: request.firstName,
      lastName: request.lastName,
      email: request.email,
      document: request.document,
      birthDate: request.birthDate,
      role: request.role,
      phones: request.phones || [],
      createdAt: new Date().toISOString(),
    }

    data.employees.push(newEmployee)
    data.lastId = parseInt(newId)
    saveStorageData(data)

    return { id: newId }
  },

  /**
   * Atualiza funcionário
   */
  async updateEmployee(id: string, request: UpdateEmployeeRequest): Promise<void> {
    // Simula delay de rede
    await new Promise((resolve) => setTimeout(resolve, 400))

    const data = getStorageData()
    const index = data.employees.findIndex((emp) => emp.id === id)

    if (index === -1) {
      throw new Error('Employee not found.')
    }

    data.employees[index] = {
      ...data.employees[index],
      firstName: request.firstName,
      lastName: request.lastName,
      email: request.email,
      document: request.document,
      birthDate: request.birthDate,
      role: request.role,
      phones: request.phones || [],
      updatedAt: new Date().toISOString(),
    }

    saveStorageData(data)
  },

  /**
   * Deleta funcionário
   */
  async deleteEmployee(id: string): Promise<void> {
    // Simula delay de rede
    await new Promise((resolve) => setTimeout(resolve, 300))

    const data = getStorageData()
    const index = data.employees.findIndex((emp) => emp.id === id)

    if (index === -1) {
      throw new Error('Employee not found.')
    }

    data.employees.splice(index, 1)
    saveStorageData(data)
  },

  /**
   * Limpa todos os dados mockados (útil para reset)
   */
  clearMockData(): void {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    initializeMockData() // Reinicializa com dados padrão
  },
}

/**
 * Verifica se um erro é de conexão/backend offline
 */
export function isBackendOffline(error: any): boolean {
  if (!error) return false

  // Erro de rede
  if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') return true
  if (error.message?.includes('Network Error')) return true
  if (error.message?.includes('timeout')) return true

  // Erro de conexão recusada
  if (error.code === 'ERR_CONNECTION_REFUSED') return true

  // Status 0 geralmente indica que não houve resposta do servidor
  if (error.response?.status === 0) return true

  return false
}
