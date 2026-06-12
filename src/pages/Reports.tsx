import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, PageHeader, Badge } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { buildDelayRate } from "@/utils/metrics";

export const ReportsPage = () => {
  const { database } = useWorkspace();
  const delayRate = buildDelayRate(database);
  const completionRate = Math.round((database.tasks.filter((task) => task.status === "done").length / (database.tasks.length || 1)) * 100);

  const productivityData = database.performance
    .map((metric) => ({
      name: database.users.find((user) => user.id === metric.userId)?.name.split(" ")[0] ?? metric.userId,
      concluido: metric.completed,
      atrasado: metric.delayed,
      eficiencia: metric.efficiency,
    }))
    .sort((a, b) => b.eficiencia - a.eficiencia);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Relatórios"
        description="Dashboard analítico com taxa de conclusão, produtividade e atrasos."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={completionRate > 70 ? "success" : "warning"}>{completionRate}% concluído</Badge>
            <Badge tone={delayRate > 20 ? "danger" : "info"}>{delayRate}% em atraso</Badge>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Produtividade por utilizador</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Comparativo entre concluídas, atrasadas e eficiência estimada.</p>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="concluido" name="Concluídas" fill="#22C55E" radius={[12, 12, 0, 0]} />
                <Bar dataKey="atrasado" name="Atrasadas" fill="#EF4444" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Eficiência da equipa</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Score de eficiência calculado (0-100) por utilizador.</p>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="eficiencia" name="Eficiência" fill="#2563EB" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

