// Definições de tipos TypeScript para a aplicação

export enum Role {
  Employee = 1,
  Leader = 2,
  Director = 3,
}

export interface Employee {
  id: string
  firstName: string
  lastName: string
  email: string
  document: string
  birthDate: string
  role: Role
  phones: string[]
  createdAt: string
  updatedAt?: string
  fullName?: string
}

export interface CreateEmployeeRequest {
  firstName: string
  lastName: string
  email: string
  document: string
  birthDate: string
  role: Role
  password: string
  phones?: string[]
}

export interface UpdateEmployeeRequest {
  firstName: string
  lastName: string
  email: string
  document: string
  birthDate: string
  role: Role
  phones?: string[]
}

export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}
