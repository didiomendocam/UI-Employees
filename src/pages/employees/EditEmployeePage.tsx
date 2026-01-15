import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { employeeService } from '@/services/employee.service'
import type { Employee, UpdateEmployeeRequest } from '@/types'
import EmployeeForm from '@/components/EmployeeForm'
import toast from 'react-hot-toast'

export default function EditEmployeePage() {
  const { id } = useParams<{ id: string }>()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (id) {
      loadEmployee()
    }
  }, [id])

  const loadEmployee = async () => {
    try {
      setLoadingData(true)
      setError('')
      const data = await employeeService.getById(id!)
      setEmployee(data)
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao carregar funcionário'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoadingData(false)
    }
  }

  const handleSubmit = async (data: UpdateEmployeeRequest) => {
    if (!id) return

    setIsLoading(true)
    try {
      await employeeService.update(id, data)
      toast.success('Funcionário atualizado com sucesso!')
      navigate('/employees')
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Erro ao atualizar funcionário'
      toast.error(errorMsg)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  if (loadingData) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando funcionário...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <p>{error}</p>
          <button onClick={() => navigate('/employees')} className="btn btn-primary">
            Voltar para Lista
          </button>
        </div>
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="page-container">
        <div className="error-container">
          <p>Funcionário não encontrado</p>
          <button onClick={() => navigate('/employees')} className="btn btn-primary">
            Voltar para Lista
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="header-content">
          <div>
            <h1>Editar Funcionário</h1>
            <p>Atualize as informações do funcionário</p>
          </div>
          <button
            onClick={() => navigate('/employees')}
            className="btn btn-secondary"
          >
            ← Voltar
          </button>
        </div>
      </header>

      <main className="page-main">
        <div className="form-container">
          <EmployeeForm
            initialData={{
              firstName: employee.firstName,
              lastName: employee.lastName,
              email: employee.email,
              document: employee.document,
              birthDate: employee.birthDate,
              role: employee.role,
              phones: employee.phones || [],
            }}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            showPassword={false}
          />
        </div>
      </main>
    </div>
  )
}
