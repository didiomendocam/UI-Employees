import { useAuth } from '@/auth/useAuth'

function HomePage() {
  const { logout } = useAuth()

  return (
    <div className="home-page">
      <header className="header">
        <div className="header-content">
          <div>
            <h1>UI Employees</h1>
            <p>Sistema de Gestão de Funcionários</p>
          </div>
          <button onClick={logout} className="logout-button">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7.5 17.5H4.16667C3.24619 17.5 2.5 16.7538 2.5 15.8333V4.16667C2.5 3.24619 3.24619 2.5 4.16667 2.5H7.5M13.3333 14.1667L17.5 10M17.5 10L13.3333 5.83333M17.5 10H7.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Sair
          </button>
        </div>
      </header>
      <main className="main-content">
        <div className="welcome-card">
          <h2>Bem-vindo!</h2>
          <p>Projeto React + TypeScript inicializado com sucesso.</p>
          <p>Pronto para implementação das funcionalidades.</p>
        </div>
      </main>
    </div>
  )
}

export default HomePage
