import { Plus, Pencil, Trash2, ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Badge, Button, DataTable, EmptyState, Modal, PageHeader } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useUiStore } from "@/store/ui-store";
import { useToast } from "@/hooks/useToast";
import type { Project } from "@/types";
import { relativeDate } from "@/utils/format";

const priorityTone = (priority: Project["priority"]) => {
  if (priority === "critical") return "danger";
  if (priority === "high") return "warning";
  if (priority === "medium") return "info";
  return "neutral";
};

const statusTone = (status: Project["status"]) => {
  if (status === "active") return "success";
  if (status === "on_hold") return "warning";
  if (status === "completed") return "success";
  if (status === "cancelled") return "danger";
  return "neutral";
};

const statusLabel: Record<Project["status"], string> = {
  planning: "Planeamento",
  active: "Activo",
  on_hold: "Em Espera",
  completed: "Concluído",
  cancelled: "Cancelado",
};

const priorityLabel: Record<Project["priority"], string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  critical: "Crítica",
};

export const ProjectsPage = () => {
  const { user } = useAuth();
  const { database, createProject, updateProject, removeProject } = useWorkspace();
  const { globalSearch } = useUiStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const projects = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    if (!query) return database.projects;
    return database.projects.filter((project) => project.title.toLowerCase().includes(query) || project.description.toLowerCase().includes(query));
  }, [database.projects, globalSearch]);

  const rows = useMemo(
    () =>
      projects.map((project) => {
        const owner = database.users.find((item) => item.id === project.ownerId);
        return [
          <div key={`${project.id}-title`} className="space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">{project.title}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{project.description}</p>
          </div>,
          <Badge key={`${project.id}-status`} tone={statusTone(project.status)}>
            {statusLabel[project.status]}
          </Badge>,
          <Badge key={`${project.id}-priority`} tone={priorityTone(project.priority)}>
            {priorityLabel[project.priority]}
          </Badge>,
          <div key={`${project.id}-owner`} className="text-sm">
            <p className="font-medium text-slate-900 dark:text-white">{owner?.name ?? "—"}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{owner?.title ?? ""}</p>
          </div>,
          <div key={`${project.id}-dates`} className="text-xs text-slate-500 dark:text-slate-400">
            <p>Início: {relativeDate(project.startDate)}</p>
            <p>Fim: {relativeDate(project.endDate)}</p>
          </div>,
          <div key={`${project.id}-actions`} className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/projects/${project.id}`)}
              aria-label="Ver projecto"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setEditing(project);
                setModalOpen(true);
              }}
              aria-label="Editar projecto"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={async () => {
                if (!confirm("Eliminar este projecto e todas as tarefas relacionadas?")) return;
                await removeProject(project.id);
                showToast({ title: "Projecto eliminado", description: project.title, variant: "info" });
              }}
              aria-label="Eliminar projecto"
            >
              <Trash2 className="h-4 w-4 text-rose-600" />
            </Button>
          </div>,
        ];
      }),
    [projects, database.users, navigate, removeProject, showToast],
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Projectos"
        description="Crie, acompanhe e mantenha iniciativas alinhadas com prioridades e equipa."
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Novo projecto
          </Button>
        }
      />

      {projects.length ? (
        <DataTable columns={["Projecto", "Estado", "Prioridade", "Responsável", "Datas", ""]} rows={rows} />
      ) : (
        <EmptyState
          title="Nenhum projecto encontrado"
          description="Crie o primeiro projecto para começar a gerir tarefas, equipa e métricas."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Criar projecto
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
        title={editing ? "Editar projecto" : "Novo projecto"}
        description="Defina contexto, responsáveis, datas e prioridades do projecto."
      >
        <ProjectForm
          users={database.users}
          initial={editing}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            const ownerId = values.ownerId || user?.id || database.users[0]?.id || "";
            const payload = { ...values, ownerId };
            if (editing) {
              await updateProject(editing.id, payload);
              showToast({ title: "Projecto actualizado", description: editing.title, variant: "success" });
            } else {
              const created = await createProject(payload);
              showToast({ title: "Projecto criado", description: created.title, variant: "success" });
            }
            setModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
};

