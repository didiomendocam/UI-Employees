import api from '@/shared/api'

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
    // Tratamento de erro do backend
    if (error.response?.status === 401) {
      throw new Error(
        error.response?.data?.message || 'Credenciais inválidas.'
      )
    }
    throw error
  }
}
