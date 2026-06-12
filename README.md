# ProjectFlow — Sistema de Gestão de Projectos (SaaS)

Aplicação de gestão de projectos e tarefas de nível empresarial, inspirada em Jira, ClickUp, Asana, Monday.com e Linear. Pronta para produção, com UX premium, arquitectura escalável e integração com Firebase.

## Funcionalidades

- Autenticação completa: login, registo, recuperação de palavra-passe, logout (Firebase Auth ou modo demo local).
- Dashboard executivo: KPIs + gráficos (Recharts) com visual BI.
- Gestão de Projectos: CRUD, pesquisa global e página de detalhe com kanban do projecto.
- Gestão de Tarefas: CRUD, lista e Kanban (Drag & Drop com DND Kit), comentários e timeline básica.
- Equipa: gestão de membros, perfis (Admin/Gestor/Colaborador) e capacidade semanal.
- Notificações: central com “marcar como lidas”.
- Relatórios: produtividade, atrasos e eficiência por utilizador.
- Tema claro/escuro, animações Framer Motion, skeletons, empty/error states.

## Stack técnica

Frontend:
- React 19 + TypeScript
- Vite
- Tailwind CSS (tema “brand” com `#2563EB`)
- UI baseada em Radix + CVA (estilo shadcn)
- React Router DOM
- React Hook Form + Zod
- Lucide React
- Framer Motion
- Recharts
- DND Kit

Backend (BaaS):
- Firebase Authentication
- Firestore Database
- Firebase Storage (estrutura preparada para anexos; pode ser expandida)

Testes:
- Vitest
- React Testing Library

## Estrutura

`src/`
- `app/` providers globais
- `pages/` páginas (Dashboard, Projectos, Tarefas, Equipa, etc.)
- `layouts/` AuthLayout, DashboardLayout
- `components/` componentes por domínio (`projects/`, `tasks/`, `ui/`, etc.)
- `services/` camada de serviços (auth + operações locais)
- `contexts/` Auth, Theme, Toast, Workspace
- `hooks/` hooks de domínio e utilitários
- `firebase/` configuração Firebase
- `utils/` helpers (format, métricas, analytics)
- `tests/` testes unitários e de UI

## Começar (modo demo local)

1. Instalar dependências:
```bash
npm install
```

2. Executar:
```bash
npm run dev
```

3. Credenciais demo:
- `admin@projectflow.ao`
- `ProjectFlow@123`

Nota: Sem variáveis do Firebase, a app usa um modo demo com base em `localStorage` (ideal para desenvolvimento e previews).

## Activar Firebase (produção)

1. Criar um projecto no Firebase Console.
2. Activar **Authentication (Email/Password)**.
3. Activar **Cloud Firestore**.
4. (Opcional) Activar **Storage** para anexos.
5. Criar um ficheiro `.env.local` baseado em `.env.example`.

Variáveis esperadas (Vite):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Depois, executar normalmente (`npm run dev`). A aplicação detecta automaticamente se o Firebase está configurado.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build para produção
- `npm run preview` — preview local do build
- `npm test` — testes (Vitest)
- `npm run check` — TypeScript typecheck

## Deploy (Vercel)

1. Importar o repositório no Vercel.
2. Definir as variáveis de ambiente do Firebase nas configurações do projecto.
3. Build command: `npm run build`
4. Output: `dist`

## Notas de segurança (Firestore)

Em produção, configure regras de segurança no Firestore para:
- Permitir apenas utilizadores autenticados.
- Restringir alterações de roles a administradores.
- Limitar leitura/escrita por `userId`, `projectId` e permissões de equipa.

## Licença

Uso interno / demo.
