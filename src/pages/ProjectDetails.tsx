import { ArrowLeft, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { TaskDetails } from "@/components/tasks/TaskDetails";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Badge, Button, EmptyState, Modal, PageHeader } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useToast } from "@/hooks/useToast";
import type { Task } from "@/types";

const statusLabel = {
  planning: "Planeamento",
  active: "Activo",
  on_hold: "Em Espera",
  completed: "Concluído",
  cancelled: "Cancelado",
} as const;

export const ProjectDetailsPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { database, createTask, updateTaskStatus } = useWorkspace();
  const { showToast } = useToast();

  const project = database.projects.find((item) => item.id === projectId) ?? null;
  const tasks = useMemo(() => database.tasks.filter((task) => task.projectId === projectId), [database.tasks, projectId]);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);

  if (!project) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => navigate("/projects")}>
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>
        <EmptyState title="Projecto não encontrado" description="O projecto pode ter sido removido ou não existe neste workspace." />
      </div>
    );
  }

  const action = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Badge tone="info">{statusLabel[project.status]}</Badge>
      <Button onClick={() => setTaskModalOpen(true)}>
        <Plus className="h-4 w-4" />
        Nova tarefa
      </Button>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/projects")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <PageHeader title={project.title} description={project.description} action={action} />
        </div>
      </div>

      {tasks.length ? (
        <KanbanBoard
          tasks={tasks}
          projects={database.projects}
          users={database.users}
          onOpenTask={(task) => setDetailsTask(task)}
          onUpdateTaskStatus={updateTaskStatus}
        />
      ) : (
        <EmptyState
          title="Nenhuma tarefa neste projecto"
          description="Crie tarefas para começar a acompanhar o progresso no quadro kanban."
          action={
            <Button onClick={() => setTaskModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Criar tarefa
            </Button>
          }
        />
      )}

      <Modal open={taskModalOpen} onOpenChange={setTaskModalOpen} title="Nova tarefa" description="Adicione uma tarefa a este projecto.">
        <TaskForm
          users={database.users}
          projects={database.projects}
          defaultProjectId={project.id}
          onCancel={() => setTaskModalOpen(false)}
          onSubmit={async (values) => {
            const created = await createTask({ ...values, projectId: project.id });
            showToast({ title: "Tarefa criada", description: created.title, variant: "success" });
            setTaskModalOpen(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(detailsTask)}
        onOpenChange={(open) => {
          if (!open) setDetailsTask(null);
        }}
        title="Detalhes da tarefa"
        description="Comentários e timeline do projecto."
      >
        {detailsTask ? (
          <TaskDetails
            task={detailsTask}
            project={project}
            assignee={detailsTask.assigneeId ? database.users.find((item) => item.id === detailsTask.assigneeId) : undefined}
          />
        ) : null}
      </Modal>
    </div>
  );
};

