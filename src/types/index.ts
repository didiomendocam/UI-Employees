// Definições de tipos TypeScript para a aplicação

export interface Employee {
  id: string
  name: string
  email: string
  phone?: string
  position?: string
  department?: string
  createdAt?: string
  updatedAt?: string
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
