## 1. Desenho da Arquitetura

```mermaid
flowchart LR
    A["Cliente Web React"] --> B["Camada de Rotas"]
    B --> C["Layouts e Páginas"]
    C --> D["Componentes Reutilizáveis"]
    D --> E["Hooks, Contextos e Store"]
    E --> F["Serviços de Aplicação"]
    F --> G["Firebase Authentication"]
    F --> H["Cloud Firestore"]
    F --> I["Firebase Storage"]
    H --> J["Colecções de Domínio"]
    I --> K["Anexos e Avatares"]
```

## 2. Descrição Tecnológica
- **Frontend**: React 19 + TypeScript + Vite
- **UI e Estilo**: Tailwind CSS + shadcn/ui + Lucide React + Framer Motion
- **Navegação**: React Router DOM
- **Formulários**: React Hook Form + Zod
- **Gráficos**: Recharts
- **Drag and Drop**: DND Kit
- **Backend as a Service**: Firebase Authentication + Firestore + Firebase Storage
- **Testes**: Vitest + React Testing Library
- **Gestão de estado local/global**: Context API para autenticação/tema, store leve baseada em hooks utilitários para filtros e UI state
- **Deploy**: Vercel

## 3. Estrutura do Projecto
```text
src/
├── app/
├── pages/
├── routes/
├── layouts/
├── components/
│   ├── dashboard/
│   ├── projects/
│   ├── tasks/
│   ├── users/
│   ├── notifications/
│   └── ui/
├── services/
├── hooks/
├── contexts/
├── store/
├── types/
├── utils/
├── firebase/
├── constants/
└── tests/
```

## 4. Decisões de Arquitectura
- Arquitectura front-end modular por domínio, separando páginas, layouts, componentes partilhados, serviços e tipos.
- Firebase é usado como backend gerido para reduzir complexidade operacional e acelerar time-to-market.
- Firestore armazena entidades principais e alimenta dashboards, Kanban, notificações e relatórios.
- Authentication centraliza login, sessão e recuperação de palavra-passe.
- Storage suporta anexos, imagens de perfil e ficheiros de projecto.
- Componentes reutilizáveis e design tokens centralizados garantem consistência visual.
- Rotas protegidas por camada de autenticação e verificação de permissões por perfil.
- Validação de formulários feita com Zod em conjunto com React Hook Form.

## 5. Definição de Rotas
| Rota | Finalidade |
|------|------------|
| `/` | Redireccionamento inteligente para login ou dashboard |
| `/login` | Página de autenticação |
| `/register` | Página de registo |
| `/forgot-password` | Recuperação de palavra-passe |
| `/dashboard` | Painel executivo principal |
| `/projects` | Lista de projectos |
| `/projects/:projectId` | Detalhe do projecto |
| `/tasks` | Lista de tarefas |
| `/projects/:projectId/board` | Quadro Kanban do projecto |
| `/team` | Gestão da equipa |
| `/calendar` | Planeamento e agenda |
| `/reports` | Relatórios e analytics |
| `/notifications` | Centro de notificações |
| `/settings` | Configurações do utilizador e da organização |
| `*` | Página 404 |

## 6. Mapeamento de Layouts
| Layout | Rotas associadas | Responsabilidade |
|--------|------------------|------------------|
| `AuthLayout` | `/login`, `/register`, `/forgot-password` | Experiência de autenticação com hero visual e formulários |
| `DashboardLayout` | Rotas privadas | Sidebar, topbar, pesquisa, notificações, perfil e conteúdo |
| `MinimalLayout` | `*` | Estados especiais, 404 e ecrãs de fallback |

## 7. Serviços da Aplicação
| Serviço | Responsabilidade |
|---------|------------------|
| `authService` | Login, registo, logout, reset de senha, observer de sessão |
| `projectService` | CRUD de projectos, pesquisa, filtros e agregações |
| `taskService` | CRUD de tarefas, mudança de estado, comentários e queries por projecto |
| `userService` | Gestão de perfis, papéis, convites e actividade |
| `notificationService` | Criação, leitura, listagem e agrupamento de notificações |
| `reportService` | Cálculo de métricas, séries temporais e datasets para gráficos |
| `storageService` | Upload, remoção e recuperação de URLs de ficheiros |

## 8. Definição de Tipos Principais
```ts
export type UserRole = "admin" | "manager" | "collaborator";

export type ProjectStatus =
  | "planning"
  | "active"
  | "on_hold"
  | "completed"
  | "cancelled";

export type ProjectPriority = "low" | "medium" | "high" | "critical";

export type TaskStatus =
  | "backlog"
  | "todo"
  | "in_progress"
  | "in_review"
  | "done";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  teamMemberIds: string[];
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  mentions: string[];
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  commentCount: number;
  attachmentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: "task_due" | "comment" | "project_created" | "status_changed";
  title: string;
  description: string;
  read: boolean;
  entityId?: string;
  entityType?: "project" | "task";
  createdAt: string;
}
```

## 9. Modelo de Dados
### 9.1 Diagrama Entidade-Relacionamento
```mermaid
erDiagram
    USERS ||--o{ PROJECT_MEMBERS : "participa"
    USERS ||--o{ TASKS : "responsavel"
    USERS ||--o{ COMMENTS : "escreve"
    USERS ||--o{ NOTIFICATIONS : "recebe"
    PROJECTS ||--o{ TASKS : "contem"
    PROJECTS ||--o{ PROJECT_MEMBERS : "agrega"
    TASKS ||--o{ COMMENTS : "possui"
    TASKS ||--o{ TASK_ACTIVITY : "gera"

    USERS {
      string id
      string name
      string email
      string avatarUrl
      string role
      boolean isActive
      timestamp createdAt
      timestamp updatedAt
    }

    PROJECTS {
      string id
      string title
      string description
      string ownerId
      string status
      string priority
      timestamp startDate
      timestamp endDate
      number progress
      timestamp createdAt
      timestamp updatedAt
    }

    TASKS {
      string id
      string projectId
      string title
      string description
      string assigneeId
      string priority
      string status
      timestamp dueDate
      number commentCount
      timestamp createdAt
      timestamp updatedAt
    }

    COMMENTS {
      string id
      string taskId
      string authorId
      string content
      string[] mentions
      timestamp createdAt
    }

    NOTIFICATIONS {
      string id
      string userId
      string type
      string title
      boolean read
      timestamp createdAt
    }
```

### 9.2 Estrutura de Colecções Firestore
- `users/{userId}`
- `projects/{projectId}`
- `projects/{projectId}/members/{memberId}`
- `projects/{projectId}/activity/{activityId}`
- `tasks/{taskId}`
- `tasks/{taskId}/comments/{commentId}`
- `notifications/{notificationId}`
- `reports/weeklySnapshots`

## 10. Regras de Segurança e Permissões
- Administrador tem acesso total sobre utilizadores, projectos, tarefas, relatórios e configurações.
- Gestor pode criar e editar projectos/tarefas da sua organização, gerir membros dos projectos atribuídos e visualizar relatórios.
- Colaborador pode visualizar projectos permitidos, actualizar tarefas atribuídas, comentar e consultar o próprio desempenho.
- Regras do Firestore devem validar acesso por autenticação, papel e pertença ao projecto.
- Uploads no Storage devem restringir tipos permitidos e caminhos por organização/utilizador.

## 11. Estratégia de Estado e Dados
- `AuthContext` mantém utilizador autenticado, loading inicial e métodos de sessão.
- `ThemeContext` controla modo claro/escuro e persistência local.
- Hooks como `useProjects`, `useTasks`, `useNotifications` e `useReports` encapsulam queries e transformação de dados.
- Estado efémero de UI fica local aos componentes ou em store leve para filtros, drawers e modais.
- Queries são desenhadas para suportar loading, erro, vazio e actualização optimista quando apropriado.

## 12. Estratégia de UX e Componentes
- Design system baseado em tokens de cor, radius, spacing, sombras e estados interactivos.
- Cards de KPI, tabelas, badges, avatares, modais, skeletons e toasts partilham APIs consistentes.
- Framer Motion é usado em entradas de secções, painéis, drawers, estados vazios e feedback microinteractivo.
- Recharts alimenta widgets do dashboard e relatórios com aparência de BI corporativo.
- DND Kit gere o Kanban com acessibilidade e persistência imediata no Firestore.

## 13. Estratégia de Testes
- Testes unitários para utilitários, validações Zod e formatação.
- Testes de componentes para formulários, tabelas, cards, modais e estados vazios/erro.
- Testes de integração para autenticação, rotas protegidas, CRUD essencial e comportamento do Kanban.
- Mocks de Firebase para fluxos críticos de autenticação e Firestore.

## 14. Estratégia de Implementação
1. Inicializar projecto Vite React TypeScript com Tailwind, shadcn/ui, Router, Firebase e toolchain de testes.
2. Configurar design system, tokens, layouts globais, providers e estrutura de rotas.
3. Implementar autenticação, contexto global e guardas de rota.
4. Construir dashboard, gestão de projectos, tarefas e Kanban com dados mockados/abstraídos.
5. Integrar Firestore, Storage e notificações em tempo real.
6. Concluir relatórios, configurações, estados de carregamento/erro e testes críticos.
7. Preparar README, `.env.example` e optimizações para deploy em Vercel.

## 15. Variáveis de Ambiente Previstas
```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```
