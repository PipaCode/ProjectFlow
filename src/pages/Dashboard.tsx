import { BarChart3, CheckCircle2, FolderKanban, ListTodo, Timer, Users } from "lucide-react";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar, BarChart, CartesianGrid, Line, LineChart } from "recharts";
import type { ReactNode } from "react";
import { Card, PageHeader, SkeletonBlock, Badge } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { buildProjectPriorityData, buildTaskStatusData, buildDelayRate, getTopPerformer } from "@/utils/metrics";
import { formatNumber } from "@/utils/format";

const chartColors = ["#2563EB", "#22C55E", "#F59E0B", "#EF4444", "#0F172A"];

const KpiCard = ({
  icon,
  label,
  value,
  helper,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  helper: string;
}) => (
  <Card className="flex items-start justify-between gap-4">
    <div>
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{helper}</p>
    </div>
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">
      {icon}
    </div>
  </Card>
);

export const DashboardPage = () => {
  const { database, loading } = useWorkspace();
  const stats = {
    totalProjects: database.projects.length,
    totalTasks: database.tasks.length,
    completedTasks: database.tasks.filter((task) => task.status === "done").length,
    pendingTasks: database.tasks.filter((task) => task.status !== "done").length,
    activeProjects: database.projects.filter((project) => project.status === "active").length,
    activeUsers: database.users.filter((item) => item.isActive).length,
  };

  const taskStatusData = buildTaskStatusData(database);
  const projectPriorityData = buildProjectPriorityData(database);
  const delayRate = buildDelayRate(database);
  const topPerformer = getTopPerformer(database.performance);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard Executivo"
        description="KPIs em tempo real e visão geral do workspace com indicadores de produtividade."
        action={
          <Badge tone={delayRate > 20 ? "warning" : "success"}>
            {delayRate}% em atraso
          </Badge>
        }
      />

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonBlock key={index} className="h-[132px] w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <KpiCard icon={<FolderKanban className="h-6 w-6" />} label="Total de Projectos" value={formatNumber(stats.totalProjects)} helper="Projectos registados no workspace" />
          <KpiCard icon={<ListTodo className="h-6 w-6" />} label="Total de Tarefas" value={formatNumber(stats.totalTasks)} helper="Tarefas em backlog e execução" />
          <KpiCard icon={<CheckCircle2 className="h-6 w-6" />} label="Tarefas Concluídas" value={formatNumber(stats.completedTasks)} helper="Itens entregues com sucesso" />
          <KpiCard icon={<Timer className="h-6 w-6" />} label="Tarefas Pendentes" value={formatNumber(stats.pendingTasks)} helper="Pendências em todo o portfolio" />
          <KpiCard icon={<BarChart3 className="h-6 w-6" />} label="Projectos Activos" value={formatNumber(stats.activeProjects)} helper="Projectos em andamento" />
          <KpiCard icon={<Users className="h-6 w-6" />} label="Utilizadores Activos" value={formatNumber(stats.activeUsers)} helper="Membros disponíveis no momento" />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Tarefas por Estado</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Distribuição do kanban para acompanhamento operacional.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={taskStatusData} dataKey="value" nameKey="name" innerRadius={68} outerRadius={110} paddingAngle={2}>
                  {taskStatusData.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Projectos por Prioridade</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Visão BI do risco e urgência das iniciativas.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={projectPriorityData} dataKey="value" nameKey="name" innerRadius={68} outerRadius={110} paddingAngle={2}>
                  {projectPriorityData.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2 space-y-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Evolução Semanal</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Comparação entre tarefas criadas e concluídas na última semana.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={database.weeklyMetrics}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="created" name="Criadas" stroke="#2563EB" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="completed" name="Concluídas" stroke="#22C55E" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Performance da Equipa</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Eficiência calculada por entregas e atrasos.</p>
          </div>

          {topPerformer ? (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Top performer</p>
              <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                {database.users.find((user) => user.id === topPerformer.userId)?.name ?? "Equipa"}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{topPerformer.efficiency}% de eficiência</p>
            </div>
          ) : null}

          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={database.performance}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis
                  dataKey="userId"
                  tickFormatter={(value) => (database.users.find((user) => user.id === value)?.name ?? value).split(" ")[0]}
                />
                <YAxis />
                <Tooltip
                  formatter={(value: number, name: string) => [value, name === "efficiency" ? "Eficiência" : name === "completed" ? "Concluídas" : "Atrasadas"]}
                  labelFormatter={(label) => database.users.find((user) => user.id === label)?.name ?? label}
                />
                <Legend />
                <Bar dataKey="efficiency" name="Eficiência" fill="#2563EB" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
