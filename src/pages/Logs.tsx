import { Activity, Filter, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { relativeDate } from "@/utils/format";

const typeConfig = {
  project_created: { label: "Projecto criado",       tone: "success"  as const, icon: "📁" },
  status_changed:  { label: "Estado alterado",        tone: "info"     as const, icon: "🔄" },
  task_due:        { label: "Prazo de tarefa",         tone: "warning"  as const, icon: "⏰" },
  comment:         { label: "Comentário",              tone: "neutral"  as const, icon: "💬" },
};

export const LogsPage = () => {
  const { database } = useWorkspace();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const logs = useMemo(() => {
    const all = [...database.notifications].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    return all.filter((log) => {
      const matchSearch =
        !search ||
        log.title.toLowerCase().includes(search.toLowerCase()) ||
        log.description.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === "all" || log.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [database.notifications, search, typeFilter]);

  const getUserName = (userId: string) =>
    database.users.find((u) => u.id === userId)?.name ?? "Sistema";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Logs de Actividade"
        description="Registo detalhado de eventos, alterações e acções no sistema."
        action={
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            <Activity className="h-4 w-4 text-brand-600" />
            <span className="font-semibold">{logs.length}</span>
            <span className="text-slate-400">eventos</span>
          </div>
        }
      />

      {/* Filters */}
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
          <Search className="h-4 w-4 flex-shrink-0 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar logs..."
            className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200"
          />
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-transparent text-sm text-slate-700 outline-none dark:text-slate-200"
          >
            <option value="all">Todos os tipos</option>
            <option value="project_created">Projectos</option>
            <option value="status_changed">Estados</option>
            <option value="task_due">Prazos</option>
            <option value="comment">Comentários</option>
          </select>
        </div>
      </Card>

      {/* Log list */}
      <Card className="p-0 overflow-hidden">
        {logs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Activity className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-700" />
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Nenhum log encontrado.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.map((log, index) => {
              const cfg = typeConfig[log.type] ?? { label: log.type, tone: "neutral" as const, icon: "📌" };
              return (
                <div
                  key={log.id}
                  className="flex items-start gap-4 px-6 py-4 transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
                >
                  {/* Timeline line */}
                  <div className="relative flex flex-col items-center">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 text-base dark:bg-slate-800">
                      {cfg.icon}
                    </span>
                    {index < logs.length - 1 && (
                      <div className="mt-1 h-full w-0.5 flex-1 bg-slate-100 dark:bg-slate-800" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {log.title}
                      </p>
                      <Badge tone={cfg.tone}>{cfg.label}</Badge>
                      {!log.read && (
                        <span className="h-2 w-2 rounded-full bg-brand-500" />
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                      {log.description}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        {relativeDate(log.createdAt)}
                      </span>
                      <span className="text-xs text-slate-300 dark:text-slate-700">•</span>
                      <span className="text-xs text-slate-400">
                        Utilizador: {getUserName(log.userId)}
                      </span>
                      {log.entityType && (
                        <>
                          <span className="text-xs text-slate-300 dark:text-slate-700">•</span>
                          <span className="text-xs capitalize text-slate-400">
                            {log.entityType === "project" ? "Projecto" : "Tarefa"}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
