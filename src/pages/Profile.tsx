import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Mail, MapPin, Save, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Badge, Button, Card, PageHeader, TextInput } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useToast } from "@/hooks/useToast";

const schema = z.object({
  name: z.string().min(2, "Nome obrigatório."),
  title: z.string().min(2, "Função obrigatória."),
  timezone: z.string().min(2, "Timezone obrigatória."),
  weeklyCapacity: z.coerce.number().min(1).max(80),
});

type ProfileSchema = z.infer<typeof schema>;

const roleLabel: Record<string, string> = {
  admin: "Administrador",
  manager: "Gestor",
  collaborator: "Colaborador",
};

const roleTone: Record<string, "warning" | "info" | "neutral"> = {
  admin: "warning",
  manager: "info",
  collaborator: "neutral",
};

export const ProfilePage = () => {
  const { user } = useAuth();
  const { database, updateUser } = useWorkspace();
  const { showToast } = useToast();

  const fullUser = database.users.find((u) => u.id === user?.id) ?? user;

  const form = useForm<ProfileSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: fullUser?.name ?? "",
      title: fullUser?.title ?? "",
      timezone: fullUser?.timezone ?? "Africa/Luanda",
      weeklyCapacity: fullUser?.weeklyCapacity ?? 40,
    },
  });

  const myProjects = database.projects.filter(
    (p) => p.ownerId === user?.id || p.teamMemberIds.includes(user?.id ?? ""),
  );
  const myTasks = database.tasks.filter((t) => t.assigneeId === user?.id);
  const completedTasks = myTasks.filter((t) => t.status === "done");

  return (
    <div className="space-y-8">
      <PageHeader
        title="Perfil"
        description="Informações pessoais, função e preferências do utilizador."
      />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Avatar card */}
        <div className="space-y-4">
          <Card className="flex flex-col items-center gap-4 text-center">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-100 text-3xl font-bold text-brand-600 dark:bg-brand-500/20 dark:text-brand-300">
                {fullUser?.name.slice(0, 2).toUpperCase()}
              </div>
              <button className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white shadow dark:border-slate-900">
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{fullUser?.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{fullUser?.title}</p>
            </div>
            <Badge tone={roleTone[fullUser?.role ?? "collaborator"]}>
              {roleLabel[fullUser?.role ?? "collaborator"]}
            </Badge>
            <div className="w-full space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{fullUser?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span>{fullUser?.timezone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <User className="h-4 w-4 flex-shrink-0" />
                <span>
                  {fullUser?.isActive ? (
                    <Badge tone="success">Activo</Badge>
                  ) : (
                    <Badge tone="neutral">Inactivo</Badge>
                  )}
                </span>
              </div>
            </div>
          </Card>

          {/* Stats */}
          <Card>
            <p className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Estatísticas</p>
            <div className="space-y-3">
              {[
                { label: "Projectos", value: myProjects.length },
                { label: "Tarefas atribuídas", value: myTasks.length },
                { label: "Tarefas concluídas", value: completedTasks.length },
                {
                  label: "Taxa de conclusão",
                  value: myTasks.length
                    ? `${Math.round((completedTasks.length / myTasks.length) * 100)}%`
                    : "—",
                },
                { label: "Capacidade semanal", value: `${fullUser?.weeklyCapacity}h` },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Edit form */}
        <div className="space-y-6">
          <Card>
            <p className="mb-6 text-sm font-semibold text-slate-900 dark:text-white">
              Editar informações
            </p>
            <form
              className="space-y-5"
              onSubmit={form.handleSubmit(async (values) => {
                if (!user) return;
                await updateUser(user.id, {
                  name: values.name,
                  title: values.title,
                  timezone: values.timezone,
                  weeklyCapacity: values.weeklyCapacity,
                });
                showToast({
                  title: "Perfil actualizado",
                  description: "As suas informações foram guardadas.",
                  variant: "success",
                });
              })}
            >
              <TextInput
                label="Nome completo"
                placeholder="António Muleya"
                error={form.formState.errors.name?.message}
                {...form.register("name")}
              />
              <TextInput
                label="Função / Cargo"
                placeholder="Gestor de Projectos"
                error={form.formState.errors.title?.message}
                {...form.register("title")}
              />
              <TextInput
                label="Timezone"
                placeholder="Africa/Luanda"
                error={form.formState.errors.timezone?.message}
                {...form.register("timezone")}
              />
              <TextInput
                label="Capacidade semanal (horas)"
                type="number"
                placeholder="40"
                error={form.formState.errors.weeklyCapacity?.message}
                {...form.register("weeklyCapacity")}
              />
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  <Save className="h-4 w-4" />
                  {form.formState.isSubmitting ? "A guardar..." : "Guardar alterações"}
                </Button>
              </div>
            </form>
          </Card>

          {/* Recent tasks */}
          <Card>
            <p className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
              Tarefas recentes
            </p>
            {myTasks.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Sem tarefas atribuídas.
              </p>
            ) : (
              <div className="space-y-3">
                {myTasks.slice(0, 5).map((task) => {
                  const project = database.projects.find((p) => p.id === task.projectId);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                          {task.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {project?.title ?? "—"}
                        </p>
                      </div>
                      <Badge
                        tone={
                          task.status === "done"
                            ? "success"
                            : task.status === "in_progress"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {task.status === "done"
                          ? "Concluído"
                          : task.status === "in_progress"
                            ? "Em progresso"
                            : task.status === "todo"
                              ? "A fazer"
                              : "Backlog"}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
