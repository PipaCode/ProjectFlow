import { LayoutGrid, List, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { TaskDetails } from "@/components/tasks/TaskDetails";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Badge, Button, DataTable, EmptyState, Modal, PageHeader } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useUiStore } from "@/store/ui-store";
import { useToast } from "@/hooks/useToast";
import type { Task, TaskStatus } from "@/types";
import { relativeDate } from "@/utils/format";

const statusLabel: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "A Fazer",
  in_progress: "Em Progresso",
  in_review: "Em Revisão",
  done: "Concluído",
};

const statusTone: Record<TaskStatus, "neutral" | "info" | "warning" | "success"> = {
  backlog: "neutral",
  todo: "info",
  in_progress: "warning",
  in_review: "warning",
  done: "success",
};

export const TasksPage = () => {
  const { database, createTask, updateTask, removeTask, updateTaskStatus } = useWorkspace();
  const { globalSearch } = useUiStore();
  const { showToast } = useToast();
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);
  const [projectFilter, setProjectFilter] = useState<string>("all");

  const filteredTasks = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    return database.tasks.filter((task) => {
      const matchesSearch = !query || task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query);
      const matchesProject = projectFilter === "all" || task.projectId === projectFilter;
      return matchesSearch && matchesProject;
    });
  }, [database.tasks, globalSearch, projectFilter]);

  const rows = useMemo(
    () =>
      filteredTasks.map((task) => {
        const project = database.projects.find((item) => item.id === task.projectId);
        const assignee = task.assigneeId ? database.users.find((item) => item.id === task.assigneeId) : null;
        return [
          <div key={`${task.id}-title`} className="space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">{task.title}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{project?.title ?? "Sem projecto"}</p>
          </div>,
          <Badge key={`${task.id}-status`} tone={statusTone[task.status]}>
            {statusLabel[task.status]}
          </Badge>,
          <p key={`${task.id}-assignee`} className="text-sm text-slate-700 dark:text-slate-200">
            {assignee?.name ?? "—"}
          </p>,
          <p key={`${task.id}-due`} className="text-xs text-slate-500 dark:text-slate-400">
            {task.dueDate ? relativeDate(task.dueDate) : "—"}
          </p>,
          <div key={`${task.id}-actions`} className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setDetailsTask(task);
              }}
              aria-label="Detalhes"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setEditing(task);
                setModalOpen(true);
              }}
              aria-label="Editar"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={async () => {
                if (!confirm("Eliminar esta tarefa?")) return;
                await removeTask(task.id);
                showToast({ title: "Tarefa eliminada", description: task.title, variant: "info" });
              }}
              aria-label="Eliminar"
            >
              <Trash2 className="h-4 w-4 text-rose-600" />
            </Button>
          </div>,
        ];
      }),
    [database.projects, database.users, filteredTasks, removeTask, showToast],
  );

  const projectOptions = useMemo(
    () => [{ id: "all", title: "Todos os projectos" }, ...database.projects.map((project) => ({ id: project.id, title: project.title }))],
    [database.projects],
  );

  const headerAction = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950">
        <span className="text-xs uppercase tracking-[0.22em] text-slate-400">Projecto</span>
        <select
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          className="bg-transparent text-sm text-slate-700 outline-none dark:text-slate-200"
        >
          {projectOptions.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-950">
        <Button variant={view === "kanban" ? "secondary" : "ghost"} size="sm" onClick={() => setView("kanban")}>
          <LayoutGrid className="h-4 w-4" />
          Kanban
        </Button>
        <Button variant={view === "list" ? "secondary" : "ghost"} size="sm" onClick={() => setView("list")}>
          <List className="h-4 w-4" />
          Lista
        </Button>
      </div>

      <Button
        onClick={() => {
          setEditing(null);
          setModalOpen(true);
        }}
      >
        <Plus className="h-4 w-4" />
        Nova tarefa
      </Button>
    </div>
  );

  return (
    <div className="space-y-8">
      <PageHeader title="Tarefas" description="Planeie, atribua e acompanhe o fluxo de trabalho no estilo Jira/Linear." action={headerAction} />

      {filteredTasks.length ? (
        view === "kanban" ? (
          <KanbanBoard
            tasks={filteredTasks}
            projects={database.projects}
            users={database.users}
            onOpenTask={(task) => setDetailsTask(task)}
            onUpdateTaskStatus={updateTaskStatus}
          />
        ) : (
          <DataTable columns={["Tarefa", "Estado", "Responsável", "Data limite", ""]} rows={rows} />
        )
      ) : (
        <EmptyState
          title="Nenhuma tarefa encontrada"
          description="Crie tarefas e distribua-as nas colunas do kanban para monitorizar entregas e gargalos."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Criar tarefa
            </Button>
          }
        />
      )}

      <Modal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditing(null);
        }}
        title={editing ? "Editar tarefa" : "Nova tarefa"}
        description="Defina prioridade, responsável, data limite e estado inicial."
      >
        <TaskForm
          users={database.users}
          projects={database.projects}
          initial={editing}
          defaultProjectId={projectFilter === "all" ? undefined : projectFilter}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            if (editing) {
              await updateTask(editing.id, values);
              showToast({ title: "Tarefa actualizada", description: editing.title, variant: "success" });
            } else {
              const created = await createTask(values);
              showToast({ title: "Tarefa criada", description: created.title, variant: "success" });
            }
            setModalOpen(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(detailsTask)}
        onOpenChange={(open) => {
          if (!open) setDetailsTask(null);
        }}
        title="Detalhes da tarefa"
        description="Comentários, timeline e contexto para colaboração."
      >
        {detailsTask ? (
          <TaskDetails
            task={detailsTask}
            project={database.projects.find((project) => project.id === detailsTask.projectId)}
            assignee={detailsTask.assigneeId ? database.users.find((item) => item.id === detailsTask.assigneeId) : undefined}
          />
        ) : null}
      </Modal>
    </div>
  );
};

