import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { employeeService } from '@/services/employee.service'
import type { CreateEmployeeRequest } from '@/types'
import EmployeeForm from '@/components/EmployeeForm'
import toast from 'react-hot-toast'

export default function CreateEmployeePage() {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (data: CreateEmployeeRequest) => {
    setIsLoading(true)
    try {
      await employeeService.create(data)
      toast.success('Funcionário criado com sucesso!')
      navigate('/employees')
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Erro ao criar funcionário'
      toast.error(errorMsg)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="header-content">
          <div>
            <h1>Novo Funcionário</h1>
            <p>Cadastre um novo funcionário no sistema</p>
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
            onSubmit={handleSubmit}
            isLoading={isLoading}
            showPassword={true}
          />
        </div>
      </main>
    </div>
  )
}
