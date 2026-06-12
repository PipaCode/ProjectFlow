import {
  BarChart3,
  Bell,
  CalendarDays,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Moon,
  Settings,
  Shield,
  SunMedium,
  User,
  Users,
  X,
  Activity,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { useUiStore } from "@/store/ui-store";
import { SearchField, Button } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { relativeDate } from "@/utils/format";

const navItems = [
  { label: "Dashboard",    href: "/dashboard",     icon: LayoutDashboard },
  { label: "Projectos",    href: "/projects",      icon: FolderKanban },
  { label: "Tarefas",      href: "/tasks",         icon: ListTodo },
  { label: "Equipa",       href: "/team",          icon: Users },
  { label: "Calendário",   href: "/calendar",      icon: CalendarDays },
  { label: "Relatórios",   href: "/reports",       icon: BarChart3 },
  { label: "Configurações",href: "/settings",      icon: Settings },
];

const secondaryItems = [
  { label: "Perfil",       href: "/profile",       icon: User },
  { label: "Permissões",   href: "/permissions",   icon: Shield },
  { label: "Logs",         href: "/logs",          icon: Activity },
  { label: "Faturação",    href: "/billing",       icon: CreditCard },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { globalSearch, setGlobalSearch, mobileSidebarOpen, setMobileSidebarOpen } = useUiStore();
  const { database } = useWorkspace();
  const navigate = useNavigate();

  const unreadCount = database.notifications.filter(
    (n) => user && n.userId === user.id && !n.read,
  ).length;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-slate-950">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-white/5 px-5 py-5">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-700/30">
          <span className="text-sm font-bold">P</span>
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold leading-tight text-white">ProjectFlow</p>
          <p className="truncate text-[10px] uppercase tracking-[0.22em] text-slate-500">
            Gestão Corporativa
          </p>
        </div>
      </div>

      {/* Primary nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
          Principal
        </p>
        <ul className="space-y-0.5">
          {navItems.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <NavLink
                to={href}
                onClick={() => setMobileSidebarOpen(false)}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "border-l-[3px] border-brand-500 bg-white/10 pl-[9px] text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
                  ].join(" ")
                }
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="mb-2 mt-6 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
          Conta
        </p>
        <ul className="space-y-0.5">
          {secondaryItems.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <NavLink
                to={href}
                onClick={() => setMobileSidebarOpen(false)}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "border-l-[3px] border-brand-500 bg-white/10 pl-[9px] text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
                  ].join(" ")
                }
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-white/5 px-3 py-4 space-y-3">
        <div className="rounded-2xl border border-white/5 bg-white/5 px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.22em] text-slate-500">Última actividade</p>
          <p className="mt-1 truncate text-xs text-slate-300">
            {database.projects[0]
              ? `Actualizado ${relativeDate(database.projects[0].updatedAt)}`
              : "Sem actividade recente"}
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-brand-500/20 text-xs font-semibold text-brand-300">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user.name}</p>
              <p className="truncate text-[10px] text-slate-500">{user.title}</p>
            </div>
          </div>
        )}

        <button
          onClick={async () => { await logout(); navigate("/login"); }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-rose-400"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Desktop sidebar — fixed width, full height */}
      <aside className="hidden w-[260px] flex-shrink-0 lg:block">
        <div className="h-full overflow-hidden">
          <SidebarContent />
        </div>
      </aside>

      {/* Right side: header + scrollable main */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex-shrink-0 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90 z-30">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="max-w-xl flex-1">
              <SearchField
                value={globalSearch}
                onChange={setGlobalSearch}
                placeholder="Pesquisar projectos, tarefas ou equipa..."
              />
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/notifications")}
                className="relative"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </Button>

              <Button variant="ghost" size="icon" onClick={toggleTheme}>
                {theme === "light" ? (
                  <Moon className="h-5 w-5" />
                ) : (
                  <SunMedium className="h-5 w-5" />
                )}
              </Button>

              <div className="ml-1 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                  {user?.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {user?.name}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {user?.title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="min-h-full px-4 py-6 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mx-auto max-w-7xl"
            >
              <Outlet />
            </motion.div>
          </div>
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="relative h-full w-[260px]"
            >
              <button
                className="absolute right-3 top-3 z-10 rounded-lg bg-white/10 p-1.5 text-white"
                onClick={() => setMobileSidebarOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
