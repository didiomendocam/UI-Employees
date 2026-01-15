# UI Employees

Sistema de gestão de funcionários desenvolvido com React e TypeScript.

## 🚀 Tecnologias

- **React 19** - Biblioteca JavaScript para construção de interfaces
- **TypeScript** - Superset JavaScript com tipagem estática
- **Vite** - Build tool moderna e rápida
- **React Router DOM** - Roteamento para aplicações React
- **Axios** - Cliente HTTP para requisições à API

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn

## 🛠️ Instalação

1. Instale as dependências:

```bash
npm install
```

## 🏃 Executando o projeto

### Modo de desenvolvimento

```bash
npm run dev
```

O projeto estará disponível em `http://localhost:3000`

### Build para produção

```bash
npm run build
```

### Preview do build de produção

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

### Testes

```bash
# Executar todos os testes
npm test

# Executar em modo watch
npm test -- --watch

# Executar com cobertura
npm test -- --coverage
```

**Nota**: Os testes requerem Node.js 18+ para execução completa. Veja [TESTES.md](./TESTES.md) para mais detalhes.

## 📁 Estrutura do Projeto

```
ui-employees/
├── public/          # Arquivos estáticos
├── src/
│   ├── app/         # Componente principal e configurações
│   ├── pages/       # Páginas da aplicação
│   ├── components/  # Componentes reutilizáveis
│   ├── services/    # Serviços e chamadas à API
│   ├── hooks/       # Custom hooks
│   ├── types/       # Definições de tipos TypeScript
│   ├── utils/       # Funções utilitárias
│   ├── styles/      # Estilos globais
│   └── main.tsx     # Ponto de entrada da aplicação
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🔌 Integração com Backend

Este projeto está integrado com o backend **Api-Employee** que utiliza arquitetura hexagonal.

### Configuração da API

A URL base da API pode ser configurada através da variável de ambiente:

```bash
VITE_API_BASE_URL=http://localhost:5063/api
```

Por padrão, a aplicação utiliza `http://localhost:5063/api` (porta padrão do backend Api-Employee).

### Endpoint de Autenticação

O login utiliza o endpoint `/api/auth/login` do backend, que:
- Recebe: `{ email: string, password: string }`
- Retorna: `{ accessToken: string, expiresIn: number }`
- Utiliza a camada de **Application** da arquitetura hexagonal

### Fluxo de Autenticação

1. Usuário preenche email e senha na tela de login
2. Frontend envia requisição para `POST /api/auth/login`
3. Backend valida credenciais através do `LoginHandler` (Application layer)
4. Backend retorna JWT token se credenciais válidas
5. Frontend armazena token no localStorage
6. Token é enviado automaticamente em requisições subsequentes via interceptor

## 🔧 Modo Offline / Mock

O sistema possui um modo offline que funciona quando o backend não está disponível:

### Credenciais Padrão (Modo Offline)

Quando o backend estiver offline, você pode usar as seguintes credenciais:

- **Email:** `admin@example.com`
- **Senha:** `admin123`

### Funcionalidades do Modo Offline

- ✅ Autenticação mockada
- ✅ CRUD completo de funcionários
- ✅ Dados persistidos em localStorage
- ✅ 3 funcionários de exemplo pré-cadastrados
- ✅ Indicador visual quando em modo mock

### Como Funciona

1. O sistema tenta conectar ao backend primeiro
2. Se o backend estiver offline, automaticamente usa dados mockados
3. Todos os dados são salvos no localStorage
4. Um badge amarelo aparece indicando "Modo Offline - Dados Mockados"

## 📝 Notas

Este projeto está integrado com o backend Api-Employee e utiliza a arquitetura hexagonal para comunicação com a API. Quando o backend estiver offline, o sistema funciona com dados mockados em localStorage.
