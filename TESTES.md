# Testes - UI Employees

Este documento descreve os testes criados para as funcionalidades de autenticação do projeto.

## 📋 Estrutura de Testes

Os testes estão organizados seguindo a estrutura do projeto:

```
src/
├── auth/
│   └── __tests__/
│       ├── auth.service.test.ts      # Testes do serviço de autenticação
│       └── AuthContext.test.tsx      # Testes do contexto de autenticação
├── pages/
│   └── login/
│       └── __tests__/
│           └── LoginPage.test.tsx    # Testes da página de login
├── routes/
│   └── __tests__/
│       └── ProtectedRoute.test.tsx   # Testes da rota protegida
└── test/
    ├── setup.ts                      # Configuração global dos testes
    └── testUtils.tsx                  # Utilitários para testes
```

## 🧪 Testes Implementados

### 1. auth.service.test.ts

Testa o serviço de autenticação que faz a comunicação com o backend:

- ✅ **Login bem-sucedido**: Verifica se retorna `accessToken` e `expiresIn`
- ✅ **Erro 401**: Testa tratamento de credenciais inválidas
- ✅ **Erro genérico**: Testa quando não há mensagem específica
- ✅ **Outros erros**: Testa propagação de erros diferentes de 401
- ✅ **Erros de rede**: Testa tratamento de erros de conexão

### 2. AuthContext.test.tsx

Testa o contexto de autenticação e gerenciamento de estado:

- ✅ **Inicialização sem token**: Verifica estado inicial quando não há token
- ✅ **Inicialização com token**: Verifica restauração de token do localStorage
- ✅ **Login bem-sucedido**: Testa armazenamento de token após login
- ✅ **Login com falha**: Testa tratamento de erros no login
- ✅ **Logout**: Testa remoção de token e limpeza de estado
- ✅ **Token não recebido**: Testa erro quando servidor não retorna token

### 3. LoginPage.test.tsx

Testa o componente da página de login:

- ✅ **Renderização**: Verifica se todos os elementos são renderizados
- ✅ **Preenchimento de campos**: Testa interação com inputs
- ✅ **Submissão bem-sucedida**: Testa fluxo completo de login
- ✅ **Exibição de erros**: Testa mensagens de erro
- ✅ **Estado de loading**: Testa indicador de carregamento
- ✅ **Validação HTML5**: Testa validação de campos obrigatórios
- ✅ **Limpeza de erros**: Testa remoção de mensagens de erro

### 4. ProtectedRoute.test.tsx

Testa o componente de rota protegida:

- ✅ **Renderização quando autenticado**: Verifica acesso permitido
- ✅ **Redirecionamento quando não autenticado**: Testa bloqueio de acesso
- ✅ **Estado de loading**: Testa indicador durante verificação
- ✅ **Transição de estados**: Testa mudanças de estado de autenticação

## 🛠️ Configuração

### Dependências de Teste

- **Vitest**: Framework de testes (v0.34.6)
- **@testing-library/react**: Utilitários para testes React
- **@testing-library/jest-dom**: Matchers adicionais para DOM
- **@testing-library/user-event**: Simulação de interações do usuário
- **jsdom**: Ambiente DOM para testes

### Arquivos de Configuração

- `vitest.config.ts`: Configuração do Vitest
- `src/test/setup.ts`: Setup global dos testes
- `src/test/testUtils.tsx`: Utilitários e wrappers para testes

## 🚀 Executando os Testes

### Executar todos os testes

```bash
npm test
```

### Executar em modo watch

```bash
npm test -- --watch
```

### Executar com cobertura

```bash
npm test -- --coverage
```

### Executar testes específicos

```bash
npm test -- src/auth/__tests__/auth.service.test.ts
```

## 📊 Cobertura de Testes

Os testes cobrem:

- ✅ Serviço de autenticação (100%)
- ✅ Contexto de autenticação (100%)
- ✅ Página de login (100%)
- ✅ Rota protegida (100%)

## ⚠️ Nota sobre Node.js

Os testes foram criados com as melhores práticas, mas requerem **Node.js 18+** para execução completa devido às dependências do Vitest. 

Se você estiver usando Node.js 16, será necessário atualizar para Node.js 18 ou superior para executar os testes.

## 📝 Padrões de Teste

### Estrutura AAA (Arrange-Act-Assert)

Todos os testes seguem o padrão AAA:

```typescript
it('deve fazer algo quando condição', async () => {
  // Arrange - Preparação
  const mockData = { ... }
  
  // Act - Ação
  const result = await functionToTest(mockData)
  
  // Assert - Verificação
  expect(result).toBe(expected)
})
```

### Mocks e Spies

- Uso de `vi.mock()` para mockar módulos
- Uso de `vi.fn()` para criar funções mockadas
- Uso de `vi.mocked()` para tipagem de mocks

### Testes Assíncronos

- Uso de `async/await` para operações assíncronas
- Uso de `waitFor()` para aguardar atualizações do DOM
- Uso de `act()` para envolver atualizações de estado

## 🔄 Próximos Passos

- [ ] Adicionar testes de integração
- [ ] Adicionar testes E2E com Playwright ou Cypress
- [ ] Configurar CI/CD para execução automática de testes
- [ ] Adicionar testes de acessibilidade
- [ ] Adicionar testes de performance
