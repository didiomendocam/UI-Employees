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

## 🎯 Próximos Passos

- [ ] Implementar autenticação
- [ ] Criar páginas de listagem de funcionários
- [ ] Implementar CRUD de funcionários
- [ ] Adicionar validação de formulários
- [ ] Implementar tratamento de erros
- [ ] Adicionar testes unitários

## 📝 Notas

Este é um projeto em fase inicial. As funcionalidades serão implementadas gradualmente.
