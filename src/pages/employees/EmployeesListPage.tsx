import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/useAuth'
import { employeeService } from '@/services/employee.service'
import type { Employee } from '@/types'
import { Role } from '@/types'
import toast from 'react-hot-toast'

export default function EmployeesListPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { logout, isMockMode } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    loadEmployees()
  }, [])

  const loadEmployees = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await employeeService.getAll()
      setEmployees(data)
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao carregar funcionários'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Tem certeza que deseja excluir ${name}?`)) return

    try {
      await employeeService.delete(id)
      toast.success(`${name} excluído com sucesso!`)
      await loadEmployees()
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao excluir funcionário'
      toast.error(errorMsg)
    }
  }

  const getRoleLabel = (role: Role): string => {
    switch (role) {
      case Role.Employee:
        return 'Funcionário'
      case Role.Leader:
        return 'Líder'
      case Role.Director:
        return 'Diretor'
      default:
        return 'Desconhecido'
    }
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando funcionários...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="header-content">
          <div>
            <h1>Funcionários</h1>
            <p>Gestão de funcionários</p>
            {isMockMode && (
              <div className="mock-mode-badge">
                🔧 Modo Offline - Dados Mockados
              </div>
            )}
          </div>
          <div className="header-actions">
            <button
              onClick={() => navigate('/employees/create')}
              className="btn btn-primary"
            >
              + Novo Funcionário
            </button>
            <button onClick={logout} className="btn btn-secondary">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="page-main">
        {error && (
          <div className="error-message" role="alert">
            {error}
            <button onClick={loadEmployees} className="retry-btn">
              Tentar novamente
            </button>
          </div>
        )}

        {employees.length === 0 && !error ? (
          <div className="empty-state">
            <p>Nenhum funcionário cadastrado</p>
            <button
              onClick={() => navigate('/employees/create')}
              className="btn btn-primary"
            >
              Cadastrar Primeiro Funcionário
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="employees-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Documento</th>
                  <th>Data de Nascimento</th>
                  <th>Cargo</th>
                  <th>Telefones</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <strong>{employee.fullName || `${employee.firstName} ${employee.lastName}`}</strong>
                    </td>
                    <td>{employee.email}</td>
                    <td>{employee.document}</td>
                    <td>{formatDate(employee.birthDate)}</td>
                    <td>
                      <span className={`role-badge role-${employee.role}`}>
                        {getRoleLabel(employee.role)}
                      </span>
                    </td>
                    <td>
                      {employee.phones && employee.phones.length > 0 ? (
                        <div className="phones-list">
                          {employee.phones.map((phone, index) => (
                            <span key={index} className="phone-tag">
                              {phone}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="no-data">-</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => navigate(`/employees/edit/${employee.id}`)}
                          className="btn-icon btn-edit"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() =>
                            handleDelete(
                              employee.id,
                              employee.fullName || `${employee.firstName} ${employee.lastName}`
                            )
                          }
                          className="btn-icon btn-delete"
                          title="Excluir"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
