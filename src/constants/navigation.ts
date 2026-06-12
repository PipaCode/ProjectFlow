export interface NavigationItem {
  label: string;
  href: string;
  icon: string;
}

export const primaryNavigation: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "layout-dashboard" },
  { label: "Projectos", href: "/projects", icon: "folder-kanban" },
  { label: "Tarefas", href: "/tasks", icon: "list-todo" },
  { label: "Equipa", href: "/team", icon: "users" },
  { label: "Calendário", href: "/calendar", icon: "calendar-days" },
  { label: "Relatórios", href: "/reports", icon: "bar-chart-3" },
  { label: "Configurações", href: "/settings", icon: "settings" }
];
