# ProjectFlow — Gestão Corporativa

> Desenvolvi o **ProjectFlow** como uma plataforma enterprise de gestão de projectos, tarefas e equipas, pensada especificamente para o mercado angolano.  
> Utilizei uma stack moderna com React, TypeScript, Auth0, Dark mode, Kanban com drag-and-drop e controlo de permissões por perfil.

---

## Índice

1. [Sobre o Projecto](#sobre-o-projecto)
2. [O que Construí](#o-que-construí)
3. [Funcionalidades que Implementei](#funcionalidades-que-implementei)
4. [Tecnologias que Utilizei](#tecnologias-que-utilizei)
5. [Arquitectura que Desenhei](#arquitectura-que-desenhei)
6. [Como Instalar e Executar](#como-instalar-e-executar)
7. [Variáveis de Ambiente](#variáveis-de-ambiente)
8. [Como Configurei a Autenticação](#como-configurei-a-autenticação)
9. [Perfis e Permissões que Defini](#perfis-e-permissões-que-defini)
10. [Páginas que Desenvolvi](#páginas-que-desenvolvi)
11. [Scripts Disponíveis](#scripts-disponíveis)
12. [Estrutura de Pastas](#estrutura-de-pastas)
13. [Como Contribuir](#como-contribuir)
14. [Licença](#licença)

---

## Sobre o Projecto

Criei o **ProjectFlow** para resolver um problema real que identifiquei no mercado angolano: a falta de uma ferramenta de gestão de projectos que seja ao mesmo tempo robusta para equipas corporativas e simples o suficiente para adopção rápida.

Centralizei no ProjectFlow tudo o que uma equipa precisa: projectos, tarefas, calendário, relatórios, gestão de equipa e comunicação — num único workspace premium com suporte a modo claro/escuro e autenticação segura via Auth0.

```
Credenciais demo (modo local, sem Auth0 configurado):
  E-mail:        admin@projectflow.ao
  Palavra-passe: ProjectFlow@123
```

---

## O que Construí

Desenvolvi 14 ecrãs completos, todos integrados com o mesmo design system e padrão de layout:

| Ecrã | O que faz |
|------|-----------|
| **Login** | Formulário de acesso com modo demo e suporte Auth0 |
| **Dashboard Executivo** | KPIs em tempo real, gráficos de tarefas e desempenho da equipa |
| **Gestão de Projectos** | Lista, criação, edição e eliminação de projectos |
| **Detalhes do Projecto** | Kanban por projecto com arrastar e soltar |
| **Tarefas** | Kanban global + vista em lista, filtros por projecto |
| **Equipa** | Gestão de membros, funções e desempenho individual |
| **Calendário** | Prazos de tarefas agrupados por data |
| **Relatórios** | Produtividade por utilizador e eficiência da equipa |
| **Notificações** | Centro de alertas e actualizações |
| **Perfil** | Edição de dados pessoais e estatísticas do utilizador |
| **Permissões** | Matriz de controlo de acesso e gestão de roles |
| **Logs de Actividade** | Registo detalhado de eventos do sistema |
| **Faturação** | Gestão de planos, pagamentos e facturas |
| **Configurações** | Preferências do workspace |

---

## Funcionalidades que Implementei

### Gestão de Projectos
- ✅ Criei formulários completos para criar, editar e eliminar projectos
- ✅ Implementei campos de título, descrição, datas de início/conclusão, prioridade e responsável
- ✅ Permiti associar membros da equipa a cada projecto
- ✅ Defini cinco estados de projecto: Planeamento · Activo · Em Espera · Concluído · Cancelado

### Gestão de Tarefas
- ✅ Desenvolvi CRUD completo de tarefas por projecto
- ✅ Implementei atribuição de responsável, data limite e prioridade
- ✅ Construí um quadro Kanban com arrastar e soltar usando dnd-kit
- ✅ Adicionei vista em lista como alternativa ao Kanban
- ✅ Criei filtros por projecto e pesquisa global
- ✅ Permiti alterar o estado directamente no modal de detalhes da tarefa

### Colaboração entre Membros
- ✅ Implementei um sistema de comentários por tarefa com histórico completo
- ✅ Suportei menções a membros da equipa com `@Nome`
- ✅ Mostro o autor e a data de cada comentário
- ✅ Configurei notificações automáticas para prazos, comentários e alterações de estado

### Controlo de Permissões
- ✅ Defini três perfis de acesso: **Administrador**, **Gestor** e **Colaborador**
- ✅ Criei uma matriz de 16 permissões distintas por perfil
- ✅ Restringi a alteração de roles apenas a Administradores
- ✅ Protegi todas as rotas autenticadas com `ProtectedRoute`

### Relatórios e Análise
- ✅ Calculei a produtividade por utilizador (tarefas concluídas vs atrasadas)
- ✅ Desenvolvi um score de eficiência da equipa de 0 a 100
- ✅ Visualizei a evolução semanal de tarefas criadas e concluídas com gráficos Recharts

### Autenticação
- ✅ Implementei um modo demo local com localStorage — sem necessidade de configuração extra
- ✅ Integrei Auth0 Universal Login para ambientes de produção
- ✅ Suportei registo, login e recuperação de palavra-passe
- ✅ Mantive sessão persistente entre recarregamentos

### Interface e Experiência
- ✅ Apliquei o design system Horizon Enterprise com a fonte Inter e a paleta Horizon Blue
- ✅ Implementei dark mode e light mode com toggle em tempo real
- ✅ Tornei o layout responsivo para mobile e desktop
- ✅ Corrigi problemas de overflow e sidebar inconsistente — o menu lateral é agora fixo e uniforme em todas as páginas
- ✅ Adicionei animações de transição com Framer Motion

---

## Tecnologias que Utilizei

| Categoria | O que escolhi e porquê |
|-----------|----------------------|
| **Framework** | React 19 + TypeScript 5.8 — tipagem forte e componentes reutilizáveis |
| **Build** | Vite 6 — build rápido e HMR instantâneo em desenvolvimento |
| **Estilos** | Tailwind CSS 3 — utilitários rápidos e design system consistente |
| **Autenticação** | Auth0 `@auth0/auth0-react` — segurança enterprise sem gerir passwords |
| **Formulários** | React Hook Form + Zod — validação performante com schema tipado |
| **Routing** | React Router DOM 7 — navegação declarativa com rotas protegidas |
| **Estado Global** | Zustand — simples, sem boilerplate, ideal para estado de UI |
| **Drag-and-Drop** | dnd-kit — acessível e performante para o quadro Kanban |
| **Gráficos** | Recharts — gráficos SVG responsivos para os relatórios |
| **Animações** | Framer Motion — transições suaves entre páginas |
| **Ícones** | Lucide React — ícones consistentes com stroke uniforme |
| **UI Primitivos** | Radix UI — acessibilidade garantida em modais, selects e toasts |
| **Testes** | Vitest + Testing Library — testes rápidos integrados com Vite |

---

## Arquitectura que Desenhei

Optei por uma arquitectura **feature-based** com separação clara entre UI, lógica de negócio e serviços de dados. Cada camada tem uma responsabilidade única.

```
src/
├── app/              # Providers e configuração da app
├── components/       # Componentes reutilizáveis
│   ├── tasks/        # KanbanBoard, TaskDetails, TaskForm
│   └── ui/           # primitives.tsx (Button, Card, Badge, Modal...)
├── constants/        # Dados mock, navegação, credenciais demo
├── contexts/         # AuthContext, WorkspaceContext, ThemeContext, ToastContext
├── hooks/            # useAuth, useWorkspace, useTheme, useToast
├── layouts/          # DashboardLayout, AuthLayout
├── lib/              # Utilitários (cn)
├── pages/            # Uma página por rota
│   ├── auth/         # Login, Register, ForgotPassword
│   ├── Dashboard.tsx
│   ├── Projects.tsx
│   ├── ProjectDetails.tsx
│   ├── Tasks.tsx
│   ├── Team.tsx
│   ├── Calendar.tsx
│   ├── Reports.tsx
│   ├── Notifications.tsx
│   ├── Profile.tsx
│   ├── Permissions.tsx
│   ├── Logs.tsx
│   ├── Billing.tsx
│   └── Settings.tsx
├── routes/           # AppRouter, ProtectedRoute
├── services/         # auth-service, auth0-config, app-service, local-database
├── store/            # ui-store (Zustand)
├── types/            # index.ts — todos os tipos TypeScript
└── utils/            # format, analytics
```

### O fluxo de dados que implementei

```
Utilizador
    │
    ▼
AuthContext  ←──  Auth0 SDK  ou  localStorage (modo demo)
    │
    ▼
WorkspaceContext  ←──  local-database  +  app-service
    │
    ▼
Páginas  →  Componentes  →  Primitivos UI
```

Desenhei dois contextos principais: o `AuthContext` trata exclusivamente da identidade do utilizador, enquanto o `WorkspaceContext` gere todos os dados operacionais (projectos, tarefas, comentários, notificações). Esta separação permite substituir o backend de armazenamento sem tocar na UI.

---

## Como Instalar e Executar

### Pré-requisitos

Precisei de ter instalado:
- **Node.js** ≥ 18
- **npm** ≥ 9

### Passos

```bash
# 1. Clonar o repositório
git clone https://github.com/SEU_UTILIZADOR/projectflow.git
cd projectflow

# 2. Instalar as dependências
npm install

# 3. Copiar o ficheiro de variáveis de ambiente
cp .env.example .env

# 4. Iniciar o servidor de desenvolvimento
npm run dev
```

A aplicação fica disponível em **http://localhost:5173**

> **Sem configurar o Auth0**, a aplicação funciona imediatamente em modo demo local.  
> Posso entrar com `admin@projectflow.ao` / `ProjectFlow@123` para explorar todas as funcionalidades.

---

## Variáveis de Ambiente

Criei um ficheiro `.env.example` na raiz com todas as variáveis necessárias. Para começar, basta copiá-lo:

```bash
cp .env.example .env
```

Conteúdo do `.env`:

```env
# ─── Auth0 (opcional) ─────────────────────────────────────────────────────────
# Deixo em branco para usar o modo demo local.
# Preencho quando quero activar a autenticação Auth0 em produção.
VITE_AUTH0_DOMAIN=your-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=your-client-id

# Apenas necessário se chamar uma API protegida por Auth0
# VITE_AUTH0_AUDIENCE=https://your-api-identifier
```

> ⚠️ O ficheiro `.env` está no `.gitignore` e nunca deve ser commitado para o repositório.

---

## Como Configurei a Autenticação

Implementei um sistema de autenticação **dual** — a aplicação detecta automaticamente qual modo usar:

### Modo Demo (activo por omissão)

Quando `VITE_AUTH0_DOMAIN` e `VITE_AUTH0_CLIENT_ID` **não estão definidos**, a app usa autenticação local:

- Guardo a sessão em `localStorage`
- Permito registo local de novos utilizadores
- Credenciais prontas para usar:
  ```
  admin@projectflow.ao / ProjectFlow@123
  ```

### Modo Auth0 (para produção)

Quando defino as variáveis de ambiente, a autenticação passa a usar o Auth0 Universal Login:

1. Criei uma conta em [auth0.com](https://auth0.com)
2. Criei uma nova **Single Page Application**
3. Em **Allowed Callback URLs** adicionei: `http://localhost:5173`
4. Em **Allowed Logout URLs** adicionei: `http://localhost:5173`
5. Em **Allowed Web Origins** adicionei: `http://localhost:5173`
6. Copiei o **Domain** e o **Client ID** para o `.env`

---

## Perfis e Permissões que Defini

Criei três perfis de acesso com permissões distintas. Implementei esta lógica tanto no frontend (controlos visuais) como nas acções de cada componente.

| Permissão | Admin | Gestor | Colaborador |
|-----------|:-----:|:------:|:-----------:|
| Criar projecto | ✅ | ✅ | ❌ |
| Editar projecto | ✅ | ✅ | ❌ |
| Eliminar projecto | ✅ | ❌ | ❌ |
| Ver projectos | ✅ | ✅ | ✅ |
| Criar tarefa | ✅ | ✅ | ✅ |
| Editar tarefa | ✅ | ✅ | ✅ |
| Eliminar tarefa | ✅ | ✅ | ❌ |
| Atribuir tarefa a outros | ✅ | ✅ | ❌ |
| Comentar em tarefas | ✅ | ✅ | ✅ |
| Editar perfil de membro | ✅ | ✅ | ❌ |
| Alterar função (role) | ✅ | ❌ | ❌ |
| Ver relatórios | ✅ | ✅ | ❌ |
| Aceder configurações | ✅ | ❌ | ❌ |
| Ver logs de actividade | ✅ | ❌ | ❌ |
| Gerir faturação | ✅ | ❌ | ❌ |

---

## Páginas que Desenvolvi

| Rota | Página | Acesso |
|------|--------|--------|
| `/login` | Login | Público |
| `/register` | Criar conta | Público |
| `/forgot-password` | Recuperar acesso | Público |
| `/dashboard` | Dashboard Executivo | Autenticado |
| `/projects` | Gestão de Projectos | Autenticado |
| `/projects/:id` | Detalhes do Projecto | Autenticado |
| `/tasks` | Quadro de Tarefas (Kanban + Lista) | Autenticado |
| `/team` | Gestão de Equipa | Autenticado |
| `/calendar` | Calendário de Prazos | Autenticado |
| `/reports` | Relatórios e Análise | Autenticado |
| `/notifications` | Centro de Notificações | Autenticado |
| `/profile` | Perfil do Utilizador | Autenticado |
| `/permissions` | Segurança e Permissões | Autenticado |
| `/logs` | Logs de Actividade | Autenticado |
| `/billing` | Faturação e Planos | Autenticado |
| `/settings` | Configurações do Workspace | Autenticado |

---

## Scripts Disponíveis

Configurei os seguintes scripts no `package.json`:

```bash
# Iniciar o servidor de desenvolvimento
npm run dev

# Gerar o build de produção
npm run build

# Pré-visualizar o build de produção
npm run preview

# Verificar erros de tipos TypeScript
npm run check

# Executar o linter
npm run lint

# Correr os testes (execução única)
npm run test

# Correr os testes em modo watch
npm run test:watch
```

---

## Estrutura de Pastas

```
projectflow/
├── public/                      # Ficheiros estáticos públicos
├── src/
│   ├── app/
│   │   ├── AppProviders.tsx     # Auth0Provider + todos os contexts aninhados
│   │   └── App.tsx              # Ponto de entrada da aplicação
│   ├── components/
│   │   ├── tasks/
│   │   │   ├── KanbanBoard.tsx  # Colunas drag-and-drop com dnd-kit
│   │   │   ├── TaskDetails.tsx  # Modal com comentários e mudança de estado
│   │   │   └── TaskForm.tsx     # Formulário de criação/edição de tarefas
│   │   └── ui/
│   │       └── primitives.tsx   # Button, Card, Badge, Modal, TextInput, etc.
│   ├── constants/
│   │   ├── mock-data.ts         # Dados de seed (projectos, tarefas, equipa)
│   │   └── navigation.ts        # Itens do menu lateral
│   ├── contexts/
│   │   ├── AuthContext.tsx      # Auth0Branch + LocalBranch (detecção automática)
│   │   ├── WorkspaceContext.tsx # CRUD de projectos, tarefas e comentários
│   │   ├── ThemeContext.tsx     # Dark / Light mode
│   │   └── ToastContext.tsx     # Sistema de notificações toast
│   ├── hooks/
│   │   ├── useAuth.ts           # Acesso ao AuthContext
│   │   ├── useWorkspace.ts      # Acesso ao WorkspaceContext
│   │   ├── useTheme.ts          # Toggle de tema
│   │   └── useToast.ts          # Mostrar toasts
│   ├── layouts/
│   │   ├── DashboardLayout.tsx  # Sidebar fixa + header sticky + main scrollável
│   │   └── AuthLayout.tsx       # Layout das páginas de autenticação
│   ├── pages/
│   │   ├── auth/                # Login, Register, ForgotPassword
│   │   ├── Dashboard.tsx        # KPIs e gráficos executivos
│   │   ├── Projects.tsx         # Lista e gestão de projectos
│   │   ├── ProjectDetails.tsx   # Kanban por projecto
│   │   ├── Tasks.tsx            # Kanban global + lista
│   │   ├── Team.tsx             # Membros e desempenho
│   │   ├── Calendar.tsx         # Prazos por data
│   │   ├── Reports.tsx          # Análise de produtividade
│   │   ├── Notifications.tsx    # Centro de notificações
│   │   ├── Profile.tsx          # Perfil e estatísticas pessoais
│   │   ├── Permissions.tsx      # Matriz de permissões + gestão de roles
│   │   ├── Logs.tsx             # Histórico de actividade do sistema
│   │   ├── Billing.tsx          # Planos, pagamento e facturas
│   │   └── Settings.tsx         # Preferências do workspace
│   ├── routes/
│   │   ├── AppRouter.tsx        # Todas as rotas da aplicação
│   │   └── ProtectedRoute.tsx   # Guard de autenticação
│   ├── services/
│   │   ├── auth0-config.ts      # Leitura e validação das env vars Auth0
│   │   ├── auth-service.ts      # Login, registo e logout local
│   │   ├── app-service.ts       # CRUD de dados (projectos, tarefas, etc.)
│   │   └── local-database.ts    # Persistência em localStorage
│   ├── store/
│   │   └── ui-store.ts          # Zustand — pesquisa global e sidebar mobile
│   ├── types/
│   │   └── index.ts             # AppUser, Project, Task, Comment, etc.
│   └── utils/
│       ├── format.ts            # Formatação de datas e valores
│       └── analytics.ts         # Cálculo de métricas de desempenho
├── .env.example                 # Template das variáveis de ambiente
├── .gitignore
├── package.json
├── tailwind.config.js           # Design tokens e extensões do Tailwind
├── tsconfig.json
└── vite.config.ts
```

---

## Como Contribuir

Se quiser contribuir para este projecto, siga os passos que defini:

1. Faça fork do repositório
2. Crie uma branch para a sua funcionalidade:
   ```bash
   git checkout -b feature/nome-da-funcionalidade
   ```
3. Faça commit das alterações seguindo a convenção abaixo:
   ```bash
   git commit -m "feat: descrição da funcionalidade"
   ```
4. Faça push para a sua branch:
   ```bash
   git push origin feature/nome-da-funcionalidade
   ```
5. Abra um **Pull Request** com uma descrição clara do que foi feito

### Convenção de commits que adopto

```
feat:     nova funcionalidade
fix:      correcção de bug
docs:     actualização de documentação
style:    formatação (sem mudança de lógica)
refactor: reestruturação de código existente
test:     adição ou actualização de testes
chore:    tarefas de manutenção e configuração
```

---

## Licença

Publiquei este projecto sob a licença **MIT**.  
Desenvolvido com ❤️ para o mercado angolano — **Luanda, Angola 🇦🇴**

---

<div align="center">
  <strong>ProjectFlow</strong> · Gestão Corporativa · v2.0<br/>
  Construído com React · TypeScript · Auth0 · Tailwind CSS
</div>
