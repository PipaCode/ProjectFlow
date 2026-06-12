import { CalendarDays, Flag } from "lucide-react";
import { useMemo } from "react";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { relativeDate, shortDateFormatter } from "@/utils/format";

export const CalendarPage = () => {
  const { database } = useWorkspace();

  const tasksWithDue = useMemo(
    () => database.tasks.filter((task) => task.dueDate).sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? "")),
    [database.tasks],
  );

  const grouped = useMemo(() => {
    const map = new Map<string, typeof tasksWithDue>();
    tasksWithDue.forEach((task) => {
      const key = task.dueDate ? task.dueDate.slice(0, 10) : "Sem data";
      map.set(key, [...(map.get(key) ?? []), task]);
    });
    return Array.from(map.entries());
  }, [tasksWithDue]);

  return (
    <div className="space-y-8">
      <PageHeader title="Calendário" description="Acompanhe prazos de tarefas e marcos do portfolio por data." />

      {grouped.length ? (
        <div className="space-y-6">
          {grouped.map(([dateKey, tasks]) => {
            const label = dateKey === "Sem data" ? "Sem data" : shortDateFormatter.format(new Date(dateKey));
            return (
              <Card key={dateKey} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-slate-400" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
                  </div>
                  <Badge tone="neutral">{tasks.length} tarefas</Badge>
                </div>
                <div className="space-y-3">
                  {tasks.map((task) => {
                    const project = database.projects.find((project) => project.id === task.projectId);
                    return (
                      <div key={task.id} className="flex flex-col gap-2 rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{task.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{project?.title ?? "Sem projecto"}</p>
                          </div>
                          <Badge tone={task.status === "done" ? "success" : "warning"}>{task.status === "done" ? "Concluído" : "Pendente"}</Badge>
                        </div>
                        {task.dueDate ? (
                          <p className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Flag className="h-3.5 w-3.5" />
                            {relativeDate(task.dueDate)}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState title="Sem prazos registados" description="As tarefas com data limite aparecerão aqui organizadas por dia." />
      )}
    </div>
  );
};

