import { Check, Shield, X } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, PageHeader } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useToast } from "@/hooks/useToast";
import type { UserRole } from "@/types";

const roleLabel: Record<UserRole, string> = {
  admin: "Administrador",
  manager: "Gestor",
  collaborator: "Colaborador",
};

const roleTone: Record<UserRole, "warning" | "info" | "neutral"> = {
  admin: "warning",
  manager: "info",
  collaborator: "neutral",
};

type Permission = {
  id: string;
  category: string;
  action: string;
  admin: boolean;
  manager: boolean;
  collaborator: boolean;
};

const PERMISSIONS: Permission[] = [
  { id: "p1",  category: "Projectos", action: "Criar projecto",         admin: true,  manager: true,  collaborator: false },
  { id: "p2",  category: "Projectos", action: "Editar projecto",         admin: true,  manager: true,  collaborator: false },
  { id: "p3",  category: "Projectos", action: "Eliminar projecto",       admin: true,  manager: false, collaborator: false },
  { id: "p4",  category: "Projectos", action: "Ver projectos",           admin: true,  manager: true,  collaborator: true  },
  { id: "p5",  category: "Tarefas",   action: "Criar tarefa",            admin: true,  manager: true,  collaborator: true  },
  { id: "p6",  category: "Tarefas",   action: "Editar tarefa",           admin: true,  manager: true,  collaborator: true  },
  { id: "p7",  category: "Tarefas",   action: "Eliminar tarefa",         admin: true,  manager: true,  collaborator: false },
  { id: "p8",  category: "Tarefas",   action: "Atribuir tarefa a outros",admin: true,  manager: true,  collaborator: false },
  { id: "p9",  category: "Tarefas",   action: "Comentar em tarefas",     admin: true,  manager: true,  collaborator: true  },
  { id: "p10", category: "Equipa",    action: "Ver membros",             admin: true,  manager: true,  collaborator: true  },
  { id: "p11", category: "Equipa",    action: "Editar perfil de membro", admin: true,  manager: true,  collaborator: false },
  { id: "p12", category: "Equipa",    action: "Alterar função (role)",   admin: true,  manager: false, collaborator: false },
  { id: "p13", category: "Relatórios","action": "Ver relatórios",        admin: true,  manager: true,  collaborator: false },
  { id: "p14", category: "Sistema",   action: "Aceder configurações",    admin: true,  manager: false, collaborator: false },
  { id: "p15", category: "Sistema",   action: "Ver logs de actividade",  admin: true,  manager: false, collaborator: false },
  { id: "p16", category: "Sistema",   action: "Gerir faturação",         admin: true,  manager: false, collaborator: false },
];

const categories = [...new Set(PERMISSIONS.map((p) => p.category))];

export const PermissionsPage = () => {
  const { user } = useAuth();
  const { database, updateUser } = useWorkspace();
  const { showToast } = useToast();
  const [savingId, setSavingId] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";

  const handleRoleChange = async (userId: string, role: UserRole) => {
    if (!isAdmin) {
      showToast({ title: "Sem permissão", description: "Apenas administradores podem alterar funções.", variant: "error" });
      return;
    }
    if (userId === user?.id) {
      showToast({ title: "Não permitido", description: "Não pode alterar a sua própria função.", variant: "error" });
      return;
    }
    setSavingId(userId);
    try {
      await updateUser(userId, { role });
      showToast({ title: "Função actualizada", description: `Função alterada para ${roleLabel[role]}.`, variant: "success" });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Segurança e Permissões"
        description="Controle de acesso por perfil e gestão de funções da equipa."
        action={
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
            <Shield className="h-4 w-4 text-brand-600" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Perfil actual:{" "}
              <span className="text-brand-600">
                {roleLabel[user?.role ?? "collaborator"]}
              </span>
            </span>
          </div>
        }
      />

      {/* Permission matrix */}
      <Card>
        <p className="mb-6 text-sm font-semibold text-slate-900 dark:text-white">
          Matriz de Permissões
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                <th className="pb-3 pr-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Acção
                </th>
                {(["admin", "manager", "collaborator"] as UserRole[]).map((role) => (
                  <th
                    key={role}
                    className="pb-3 px-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {roleLabel[role]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <>
                  <tr key={`cat-${cat}`}>
                    <td
                      colSpan={4}
                      className="pb-1 pt-5 text-xs font-bold uppercase tracking-wider text-brand-600"
                    >
                      {cat}
                    </td>
                  </tr>
                  {PERMISSIONS.filter((p) => p.category === cat).map((perm) => (
                    <tr
                      key={perm.id}
                      className="border-b border-slate-50 last:border-0 dark:border-slate-800/50"
                    >
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                        {perm.action}
                      </td>
                      {(["admin", "manager", "collaborator"] as UserRole[]).map((role) => (
                        <td key={role} className="py-3 px-4 text-center">
                          {perm[role] ? (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20">
                              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            </span>
                          ) : (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                              <X className="h-3.5 w-3.5 text-slate-400" />
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Team role management */}
      <Card>
        <p className="mb-6 text-sm font-semibold text-slate-900 dark:text-white">
          Gestão de Funções da Equipa
        </p>
        {!isAdmin && (
          <div className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            Apenas administradores podem alterar as funções dos membros.
          </div>
        )}
        <div className="space-y-3">
          {database.users.map((member) => (
            <div
              key={member.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-100 text-sm font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                  {member.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {member.name}
                    {member.id === user?.id && (
                      <span className="ml-2 text-xs text-slate-400">(você)</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{member.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge tone={roleTone[member.role]}>{roleLabel[member.role]}</Badge>
                {isAdmin && member.id !== user?.id && (
                  <select
                    value={member.role}
                    disabled={savingId === member.id}
                    onChange={(e) => handleRoleChange(member.id, e.target.value as UserRole)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/10 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="admin">Administrador</option>
                    <option value="manager">Gestor</option>
                    <option value="collaborator">Colaborador</option>
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
