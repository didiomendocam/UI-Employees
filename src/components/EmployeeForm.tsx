import { useState, FormEvent, useEffect } from 'react'
import { Role, type CreateEmployeeRequest, type UpdateEmployeeRequest } from '@/types'

interface EmployeeFormProps {
  initialData?: {
    firstName: string
    lastName: string
    email: string
    document: string
    birthDate: string
    role: Role
    phones: string[]
  }
  onSubmit: (data: CreateEmployeeRequest | UpdateEmployeeRequest) => Promise<void>
  isLoading?: boolean
  showPassword?: boolean
}

export default function EmployeeForm({
  initialData,
  onSubmit,
  isLoading = false,
  showPassword = false,
}: EmployeeFormProps) {
  const [firstName, setFirstName] = useState(initialData?.firstName || '')
  const [lastName, setLastName] = useState(initialData?.lastName || '')
  const [email, setEmail] = useState(initialData?.email || '')
  const [document, setDocument] = useState(initialData?.document || '')
  const [birthDate, setBirthDate] = useState(
    initialData?.birthDate ? initialData.birthDate.split('T')[0] : ''
  )
  const [role, setRole] = useState<Role>(initialData?.role || Role.Employee)
  const [password, setPassword] = useState('')
  const [phones, setPhones] = useState<string[]>(
    initialData?.phones && initialData.phones.length > 0
      ? [...initialData.phones]
      : ['']
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (initialData) {
      setFirstName(initialData.firstName)
      setLastName(initialData.lastName)
      setEmail(initialData.email)
      setDocument(initialData.document)
      setBirthDate(initialData.birthDate.split('T')[0])
      setRole(initialData.role)
      setPhones(
        initialData.phones && initialData.phones.length > 0
          ? [...initialData.phones]
          : ['']
      )
    }
  }, [initialData])

  const handlePhoneChange = (index: number, value: string) => {
    const newPhones = [...phones]
    newPhones[index] = value
    setPhones(newPhones)
  }

  const addPhone = () => {
    if (phones.length < 2) {
      setPhones([...phones, ''])
    }
  }

  const removePhone = (index: number) => {
    if (phones.length > 1) {
      const newPhones = phones.filter((_, i) => i !== index)
      setPhones(newPhones)
    }
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!firstName.trim()) newErrors.firstName = 'Nome é obrigatório'
    if (!lastName.trim()) newErrors.lastName = 'Sobrenome é obrigatório'
    if (!email.trim()) {
      newErrors.email = 'Email é obrigatório'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Email inválido'
    }
    if (!document.trim()) newErrors.document = 'Documento é obrigatório'
    if (!birthDate) newErrors.birthDate = 'Data de nascimento é obrigatória'
    if (showPassword && !password) newErrors.password = 'Senha é obrigatória'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    if (!validate()) return

    const phonesFiltered = phones.filter((phone) => phone.trim() !== '')

    const data: CreateEmployeeRequest | UpdateEmployeeRequest = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      document: document.trim(),
      birthDate: new Date(birthDate).toISOString(),
      role,
      ...(showPassword && { password }),
      ...(phonesFiltered.length > 0 && { phones: phonesFiltered }),
    }

    try {
      await onSubmit(data)
    } catch (error: any) {
      if (error.response?.data?.message) {
        setErrors({ submit: error.response.data.message })
      } else {
        setErrors({ submit: 'Erro ao salvar funcionário' })
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="employee-form">
      {errors.submit && (
        <div className="error-message" role="alert">
          {errors.submit}
        </div>
      )}

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="firstName">Nome *</label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            disabled={isLoading}
            className={errors.firstName ? 'error' : ''}
          />
          {errors.firstName && (
            <span className="field-error">{errors.firstName}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="lastName">Sobrenome *</label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            disabled={isLoading}
            className={errors.lastName ? 'error' : ''}
          />
          {errors.lastName && (
            <span className="field-error">{errors.lastName}</span>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className={errors.email ? 'error' : ''}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="document">Documento *</label>
          <input
            id="document"
            type="text"
            value={document}
            onChange={(e) => setDocument(e.target.value)}
            disabled={isLoading}
            className={errors.document ? 'error' : ''}
          />
          {errors.document && (
            <span className="field-error">{errors.document}</span>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="birthDate">Data de Nascimento *</label>
          <input
            id="birthDate"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            disabled={isLoading}
            className={errors.birthDate ? 'error' : ''}
            max={new Date().toISOString().split('T')[0]}
          />
          {errors.birthDate && (
            <span className="field-error">{errors.birthDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="role">Cargo *</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(Number(e.target.value) as Role)}
            disabled={isLoading}
          >
            <option value={Role.Employee}>Funcionário</option>
            <option value={Role.Leader}>Líder</option>
            <option value={Role.Director}>Diretor</option>
          </select>
        </div>
      </div>

      {showPassword && (
        <div className="form-group">
          <label htmlFor="password">Senha *</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            className={errors.password ? 'error' : ''}
          />
          {errors.password && (
            <span className="field-error">{errors.password}</span>
          )}
        </div>
      )}

      <div className="form-group">
        <label>Telefones (máximo 2)</label>
        {phones.map((phone, index) => (
          <div key={index} className="phone-input-group">
            <input
              type="tel"
              value={phone}
              onChange={(e) => handlePhoneChange(index, e.target.value)}
              disabled={isLoading}
              placeholder="(00) 00000-0000"
            />
            {phones.length > 1 && (
              <button
                type="button"
                onClick={() => removePhone(index)}
                disabled={isLoading}
                className="remove-phone-btn"
              >
                Remover
              </button>
            )}
          </div>
        ))}
        {phones.length < 2 && (
          <button
            type="button"
            onClick={addPhone}
            disabled={isLoading}
            className="add-phone-btn"
          >
            + Adicionar Telefone
          </button>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" disabled={isLoading} className="submit-btn">
          {isLoading ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
