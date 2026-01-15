import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EmployeeForm from '../EmployeeForm'
import { Role } from '@/types'

describe('EmployeeForm', () => {
  const mockOnSubmit = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Renderização', () => {
    it('deve renderizar todos os campos do formulário', () => {
      // Act
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

      // Assert
      expect(screen.getByLabelText(/nome/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/sobrenome/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/documento/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/data de nascimento/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/cargo/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/senha/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/telefones/i)).toBeInTheDocument()
    })

    it('não deve renderizar campo de senha quando showPassword for false', () => {
      // Act
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={false} />)

      // Assert
      expect(screen.queryByLabelText(/senha/i)).not.toBeInTheDocument()
    })

    it('deve preencher campos com dados iniciais quando fornecidos', () => {
      // Arrange
      const initialData = {
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao@example.com',
        document: '12345678900',
        birthDate: '1990-01-01T00:00:00Z',
        role: Role.Leader,
        phones: ['11999999999'],
      }

      // Act
      render(
        <EmployeeForm
          onSubmit={mockOnSubmit}
          initialData={initialData}
          showPassword={false}
        />
      )

      // Assert
      expect(screen.getByDisplayValue('João')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Silva')).toBeInTheDocument()
      expect(screen.getByDisplayValue('joao@example.com')).toBeInTheDocument()
    })
  })

  describe('Validação', () => {
    it('deve exibir erro quando campos obrigatórios estiverem vazios', async () => {
      // Arrange
      const user = userEvent.setup()
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

      // Act
      const submitButton = screen.getByRole('button', { name: /salvar/i })
      await user.click(submitButton)

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/nome é obrigatório/i)).toBeInTheDocument()
      })
      expect(mockOnSubmit).not.toHaveBeenCalled()
    })

    it('deve validar formato de email', async () => {
      // Arrange
      const user = userEvent.setup()
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

      // Act
      const emailInput = screen.getByLabelText(/email/i)
      await user.type(emailInput, 'email-invalido')
      const submitButton = screen.getByRole('button', { name: /salvar/i })
      await user.click(submitButton)

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/email inválido/i)).toBeInTheDocument()
      })
    })

    it('deve validar senha quando showPassword for true', async () => {
      // Arrange
      const user = userEvent.setup()
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

      // Act
      const firstNameInput = screen.getByLabelText(/nome/i)
      await user.type(firstNameInput, 'João')
      const lastNameInput = screen.getByLabelText(/sobrenome/i)
      await user.type(lastNameInput, 'Silva')
      const emailInput = screen.getByLabelText(/email/i)
      await user.type(emailInput, 'joao@example.com')
      const documentInput = screen.getByLabelText(/documento/i)
      await user.type(documentInput, '12345678900')
      const birthDateInput = screen.getByLabelText(/data de nascimento/i)
      await user.type(birthDateInput, '1990-01-01')

      const submitButton = screen.getByRole('button', { name: /salvar/i })
      await user.click(submitButton)

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/senha é obrigatória/i)).toBeInTheDocument()
      })
    })
  })

  describe('Submissão', () => {
    it('deve chamar onSubmit com dados corretos quando formulário for válido', async () => {
      // Arrange
      const user = userEvent.setup()
      mockOnSubmit.mockResolvedValue(undefined)

      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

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

      // Assert
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            firstName: 'João',
            lastName: 'Silva',
            email: 'joao@example.com',
            document: '12345678900',
            password: 'senha123',
          })
        )
      })
    })

    it('deve incluir telefones quando fornecidos', async () => {
      // Arrange
      const user = userEvent.setup()
      mockOnSubmit.mockResolvedValue(undefined)

      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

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

      const phoneInput = screen.getByPlaceholderText(/\(00\) 00000-0000/i)
      await user.type(phoneInput, '11999999999')

      const submitButton = screen.getByRole('button', { name: /salvar/i })
      await user.click(submitButton)

      // Assert
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            phones: ['11999999999'],
          })
        )
      })
    })
  })

  describe('Telefones', () => {
    it('deve permitir adicionar segundo telefone', async () => {
      // Arrange
      const user = userEvent.setup()
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

      // Act
      const addPhoneButton = screen.getByText(/adicionar telefone/i)
      await user.click(addPhoneButton)

      // Assert
      const phoneInputs = screen.getAllByPlaceholderText(/\(00\) 00000-0000/i)
      expect(phoneInputs).toHaveLength(2)
    })

    it('não deve permitir adicionar mais de 2 telefones', async () => {
      // Arrange
      const user = userEvent.setup()
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

      // Act
      const addPhoneButton = screen.getByText(/adicionar telefone/i)
      await user.click(addPhoneButton)
      await user.click(addPhoneButton) // Tentar adicionar terceiro

      // Assert
      const phoneInputs = screen.getAllByPlaceholderText(/\(00\) 00000-0000/i)
      expect(phoneInputs).toHaveLength(2)
      expect(screen.queryByText(/adicionar telefone/i)).not.toBeInTheDocument()
    })

    it('deve permitir remover telefone quando houver mais de um', async () => {
      // Arrange
      const user = userEvent.setup()
      render(<EmployeeForm onSubmit={mockOnSubmit} showPassword={true} />)

      // Act
      const addPhoneButton = screen.getByText(/adicionar telefone/i)
      await user.click(addPhoneButton)

      const removeButtons = screen.getAllByText(/remover/i)
      await user.click(removeButtons[0])

      // Assert
      const phoneInputs = screen.getAllByPlaceholderText(/\(00\) 00000-0000/i)
      expect(phoneInputs).toHaveLength(1)
    })
  })

  describe('Estado de loading', () => {
    it('deve desabilitar campos quando isLoading for true', () => {
      // Act
      render(
        <EmployeeForm onSubmit={mockOnSubmit} isLoading={true} showPassword={true} />
      )

      // Assert
      expect(screen.getByLabelText(/nome/i)).toBeDisabled()
      expect(screen.getByRole('button', { name: /salvando/i })).toBeDisabled()
    })
  })
})
