import { Mail, Pencil, Shield, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Card, DataTable, EmptyState, Modal, PageHeader, TextInput } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useToast } from "@/hooks/useToast";
import type { AppUser, UserRole } from "@/types";

const roleLabel: Record<UserRole, string> = {
  admin: "Administrador",
  manager: "Gestor",
  collaborator: "Colaborador",
};

const roleTone: Record<UserRole, "neutral" | "info" | "warning"> = {
  admin: "warning",
  manager: "info",
  collaborator: "neutral",
};

export const TeamPage = () => {
  const { user } = useAuth();
  const { database, updateUser } = useWorkspace();
  const { showToast } = useToast();

  const [editing, setEditing] = useState<AppUser | null>(null);
  const [open, setOpen] = useState(false);
  const [formValues, setFormValues] = useState({
    name: "",
    title: "",
    role: "collaborator" as UserRole,
    weeklyCapacity: 40,
    isActive: true,
  });

  const isAdmin = user?.role === "admin";
  const isManager = user?.role === "manager" || user?.role === "admin";

  const openEdit = (member: AppUser) => {
    setEditing(member);
    setFormValues({
      name: member.name,
      title: member.title,
      role: member.role,
      weeklyCapacity: member.weeklyCapacity,
      isActive: member.isActive,
    });
    setOpen(true);
  };

  const rows = useMemo(
    () =>
      database.users.map((member) => {
        const memberTasks = database.tasks.filter((t) => t.assigneeId === member.id);
        const doneTasks = memberTasks.filter((t) => t.status === "done");
        const efficiency = memberTasks.length
          ? Math.round((doneTasks.length / memberTasks.length) * 100)
          : 0;

        return [
          <div key={`${member.id}-name`} className="flex items-center gap-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
              {member.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-900 dark:text-white">{member.name}</p>
              <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Mail className="h-3 w-3" />
                {member.email}
              </p>
            </div>
          </div>,
          <p key={`${member.id}-title`} className="text-sm text-slate-700 dark:text-slate-200">
            {member.title}
          </p>,
          <Badge key={`${member.id}-role`} tone={roleTone[member.role]}>
            {roleLabel[member.role]}
          </Badge>,
          <Badge key={`${member.id}-status`} tone={member.isActive ? "success" : "neutral"}>
            {member.isActive ? "Activo" : "Inactivo"}
          </Badge>,
          <div key={`${member.id}-tasks`} className="space-y-1">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              {doneTasks.length}/{memberTasks.length} tarefas
            </p>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-brand-500"
                style={{ width: `${efficiency}%` }}
              />
            </div>
          </div>,
          <div key={`${member.id}-actions`} className="flex justify-end gap-2">
            {isManager && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => openEdit(member)}
                aria-label="Editar membro"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>,
        ];
      }),
    [database.users, database.tasks, isManager],
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Equipa"
        description="Gestão de membros, funções, capacidade e desempenho da equipa."
        action={
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button
                variant="secondary"
                onClick={() =>
                  showToast({
                    title: "Em breve",
                    description: "O convite por e-mail estará disponível brevemente.",
                    variant: "info",
                  })
                }
              >
                <UserPlus className="h-4 w-4" />
                Convidar membro
              </Button>
            )}
          </div>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total membros",   value: database.users.length },
          { label: "Activos",         value: database.users.filter((u) => u.isActive).length },
          { label: "Administradores", value: database.users.filter((u) => u.role === "admin").length },
          { label: "Gestores",        value: database.users.filter((u) => u.role === "manager").length },
        ].map(({ label, value }) => (
          <Card key={label} className="text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          </Card>
        ))}
      </div>

      {database.users.length ? (
        <DataTable
          columns={["Membro", "Função / Cargo", "Perfil", "Estado", "Desempenho", ""]}
          rows={rows}
        />
      ) : (
        <EmptyState
          title="Sem membros na equipa"
          description="Adicione membros à sua equipa para começar a colaborar."
        />
      )}

      {/* Edit modal */}
      <Modal
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) setEditing(null);
        }}
        title="Editar membro"
        description="Actualize a função, cargo e capacidade do membro."
      >
        {editing && (
          <div className="space-y-5">
            <TextInput
              label="Nome"
              value={formValues.name}
              onChange={(e) => setFormValues((p) => ({ ...p, name: e.target.value }))}
            />
            <TextInput
              label="Cargo / Função"
              value={formValues.title}
              onChange={(e) => setFormValues((p) => ({ ...p, title: e.target.value }))}
            />
            <div className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                <Shield className="h-4 w-4" />
                Perfil de acesso
              </span>
              <select
                value={formValues.role}
                disabled={!isAdmin || editing.id === user?.id}
                onChange={(e) =>
                  setFormValues((p) => ({ ...p, role: e.target.value as UserRole }))
                }
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/10 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="admin">Administrador</option>
                <option value="manager">Gestor</option>
                <option value="collaborator">Colaborador</option>
              </select>
              {!isAdmin && (
                <p className="text-xs text-slate-400">
                  Apenas administradores podem alterar perfis.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={formValues.isActive}
                  onChange={(e) =>
                    setFormValues((p) => ({ ...p, isActive: e.target.checked }))
                  }
                />
                Membro activo
              </label>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={async () => {
                  await updateUser(editing.id, {
                    name: formValues.name,
                    title: formValues.title,
                    role: formValues.role,
                    isActive: formValues.isActive,
                    weeklyCapacity: formValues.weeklyCapacity,
                  });
                  showToast({
                    title: "Membro actualizado",
                    description: `${formValues.name} foi actualizado com sucesso.`,
                    variant: "success",
                  });
                  setOpen(false);
                }}
              >
                Guardar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
