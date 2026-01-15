import api from '@/shared/api'
import { mockService, isBackendOffline } from '@/services/mock.service'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  expiresIn: number
}

/**
 * Realiza a autenticação do usuário através do backend Api-Employee
 * Utiliza a camada de Application da arquitetura hexagonal
 * Se o backend estiver offline, usa serviço mockado
 * @param email - Email do funcionário
 * @param password - Senha do funcionário
 * @returns LoginResponse com accessToken e expiresIn
 * @throws Error se as credenciais forem inválidas
 */
export async function loginRequest(
  email: string,
  password: string
): Promise<LoginResponse> {
  try {
    const response = await api.post<LoginResponse>('/auth/login', {
      email,
      password,
    })

    return response.data
  } catch (error: any) {
    // Se backend estiver offline, usa serviço mockado
    if (isBackendOffline(error)) {
      console.warn('Backend offline, usando serviço mockado para autenticação')
      return await mockService.login(email, password)
    }

    // Tratamento de erro do backend
    if (error.response?.status === 401) {
      throw new Error(
        error.response?.data?.message || 'Credenciais inválidas.'
      )
    }
    throw error
  }
}
