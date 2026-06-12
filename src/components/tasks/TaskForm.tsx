import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, FormSelect, TextArea, TextInput } from "@/components/ui/primitives";
import type { AppUser, Project, Task, TaskFormValues, TaskPriority, TaskStatus } from "@/types";

const schema = z.object({
  title: z.string().min(3, "Indique o título da tarefa."),
  description: z.string().min(5, "Descreva a tarefa."),
  projectId: z.string().min(1, "Selecione um projecto."),
  assigneeId: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  status: z.enum(["backlog", "todo", "in_progress", "in_review", "done"]),
  dueDate: z.string().optional(),
});

type TaskFormSchema = z.infer<typeof schema>;

const priorities: Array<{ label: string; value: TaskPriority }> = [
  { label: "Baixa", value: "low" },
  { label: "Média", value: "medium" },
  { label: "Alta", value: "high" },
  { label: "Urgente", value: "urgent" },
];

const statuses: Array<{ label: string; value: TaskStatus }> = [
  { label: "Backlog", value: "backlog" },
  { label: "A Fazer", value: "todo" },
  { label: "Em Progresso", value: "in_progress" },
  { label: "Em Revisão", value: "in_review" },
  { label: "Concluído", value: "done" },
];

export const TaskForm = ({
  users,
  projects,
  initial,
  defaultProjectId,
  onSubmit,
  onCancel,
}: {
  users: AppUser[];
  projects: Project[];
  initial?: Task | null;
  defaultProjectId?: string;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onCancel: () => void;
}) => {
  const projectOptions = useMemo(
    () => projects.map((project) => ({ label: project.title, value: project.id })),
    [projects],
  );
  const userOptions = useMemo(
    () => [{ label: "Sem responsável", value: "" }, ...users.map((user) => ({ label: user.name, value: user.id }))],
    [users],
  );

  const form = useForm<TaskFormSchema>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          title: initial.title,
          description: initial.description,
          projectId: initial.projectId,
          assigneeId: initial.assigneeId ?? "",
          priority: initial.priority,
          status: initial.status,
          dueDate: initial.dueDate?.slice(0, 10) ?? "",
        }
      : {
          title: "",
          description: "",
          projectId: defaultProjectId ?? projects[0]?.id ?? "",
          assigneeId: "",
          priority: "medium",
          status: "backlog",
          dueDate: "",
        },
  });

  return (
    <form
      className="space-y-5"
      onSubmit={form.handleSubmit(async (values) => {
        const payload: TaskFormValues = {
          ...(values as unknown as TaskFormValues),
          assigneeId: values.assigneeId ? values.assigneeId : undefined,
          dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
        };
        await onSubmit(payload);
      })}
    >
      <TextInput label="Título" placeholder="Nome da tarefa" error={form.formState.errors.title?.message} {...form.register("title")} />
      <TextArea label="Descrição" placeholder="Critérios de aceitação, contexto e notas." error={form.formState.errors.description?.message} {...form.register("description")} />

      <div className="grid gap-4 md:grid-cols-2">
        <FormSelect control={form.control} name="projectId" label="Projecto" placeholder="Seleccionar..." options={projectOptions} />
        <FormSelect control={form.control} name="assigneeId" label="Responsável" placeholder="Seleccionar..." options={userOptions} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <FormSelect control={form.control} name="priority" label="Prioridade" placeholder="Seleccionar..." options={priorities} />
        <FormSelect control={form.control} name="status" label="Estado" placeholder="Seleccionar..." options={statuses} />
        <TextInput type="date" label="Data Limite" error={form.formState.errors.dueDate?.message} {...form.register("dueDate")} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "A guardar..." : "Guardar tarefa"}
        </Button>
      </div>
    </form>
  );
};
