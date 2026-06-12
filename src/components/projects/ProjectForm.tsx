import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, FormSelect, TextArea, TextInput } from "@/components/ui/primitives";
import type { AppUser, Project, ProjectFormValues, ProjectPriority, ProjectStatus } from "@/types";

const schema = z.object({
  title: z.string().min(3, "Indique o título do projecto."),
  description: z.string().min(10, "Descreva o projecto."),
  ownerId: z.string().min(1, "Selecione um responsável."),
  startDate: z.string().min(1, "Indique a data de início."),
  endDate: z.string().min(1, "Indique a data de fim."),
  priority: z.enum(["low", "medium", "high", "critical"]),
  status: z.enum(["planning", "active", "on_hold", "completed", "cancelled"]),
  teamMemberIds: z.array(z.string()).min(1, "Selecione pelo menos 1 membro."),
  budgetKz: z.coerce.number().min(0, "O orçamento deve ser positivo."),
  tags: z.string(),
});

type ProjectFormSchema = z.infer<typeof schema>;

const priorities: Array<{ label: string; value: ProjectPriority }> = [
  { label: "Baixa", value: "low" },
  { label: "Média", value: "medium" },
  { label: "Alta", value: "high" },
  { label: "Crítica", value: "critical" },
];

const statuses: Array<{ label: string; value: ProjectStatus }> = [
  { label: "Planeamento", value: "planning" },
  { label: "Activo", value: "active" },
  { label: "Em Espera", value: "on_hold" },
  { label: "Concluído", value: "completed" },
  { label: "Cancelado", value: "cancelled" },
];

export const ProjectForm = ({
  users,
  initial,
  onSubmit,
  onCancel,
}: {
  users: AppUser[];
  initial?: Project | null;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  onCancel: () => void;
}) => {
  const form = useForm<ProjectFormSchema>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          title: initial.title,
          description: initial.description,
          ownerId: initial.ownerId,
          startDate: initial.startDate.slice(0, 10),
          endDate: initial.endDate.slice(0, 10),
          priority: initial.priority,
          status: initial.status,
          teamMemberIds: initial.teamMemberIds,
          budgetKz: initial.budgetKz,
          tags: initial.tags.join(", "),
        }
      : {
          title: "",
          description: "",
          ownerId: users[0]?.id ?? "",
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString().slice(0, 10),
          priority: "medium",
          status: "planning",
          teamMemberIds: users.slice(0, 2).map((user) => user.id),
          budgetKz: 0,
          tags: "",
        },
  });

  const userOptions = useMemo(
    () => users.map((user) => ({ label: `${user.name} (${user.title})`, value: user.id })),
    [users],
  );

  return (
    <form
      className="space-y-5"
      onSubmit={form.handleSubmit(async (values) => {
        const payload: ProjectFormValues = {
          ...(values as unknown as ProjectFormValues),
          startDate: new Date(values.startDate).toISOString(),
          endDate: new Date(values.endDate).toISOString(),
        };
        await onSubmit(payload);
      })}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput label="Título" placeholder="Nome do projecto" error={form.formState.errors.title?.message} {...form.register("title")} />
        <FormSelect control={form.control} name="ownerId" label="Responsável" placeholder="Selecionar..." options={userOptions} />
      </div>

      <TextArea label="Descrição" placeholder="Resumo executivo, objectivos e contexto do projecto." error={form.formState.errors.description?.message} {...form.register("description")} />

      <div className="grid gap-4 md:grid-cols-2">
        <TextInput type="date" label="Data Início" error={form.formState.errors.startDate?.message} {...form.register("startDate")} />
        <TextInput type="date" label="Data Fim" error={form.formState.errors.endDate?.message} {...form.register("endDate")} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <FormSelect control={form.control} name="priority" label="Prioridade" placeholder="Seleccionar..." options={priorities} />
        <FormSelect control={form.control} name="status" label="Estado" placeholder="Seleccionar..." options={statuses} />
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Equipa</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {users.map((member) => {
            const checked = form.watch("teamMemberIds").includes(member.id);
            return (
              <label
                key={member.id}
                className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) => {
                    const current = new Set(form.getValues("teamMemberIds"));
                    if (event.target.checked) {
                      current.add(member.id);
                    } else {
                      current.delete(member.id);
                    }
                    form.setValue("teamMemberIds", Array.from(current), { shouldValidate: true });
                  }}
                />
                <span className="flex-1">{member.name}</span>
                <span className="text-xs text-slate-400">{member.role}</span>
              </label>
            );
          })}
        </div>
        {form.formState.errors.teamMemberIds?.message ? <p className="text-xs text-rose-500">{form.formState.errors.teamMemberIds.message}</p> : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextInput type="number" label="Orçamento (Kz)" placeholder="0" error={form.formState.errors.budgetKz?.message} {...form.register("budgetKz")} />
        <TextInput label="Tags" placeholder="Infra, Growth, QA" error={form.formState.errors.tags?.message} {...form.register("tags")} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "A guardar..." : "Guardar projecto"}
        </Button>
      </div>
    </form>
  );
};
