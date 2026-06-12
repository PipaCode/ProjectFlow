import { CheckCircle2, CreditCard, Download, Zap } from "lucide-react";
import { Badge, Button, Card, PageHeader } from "@/components/ui/primitives";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useToast } from "@/hooks/useToast";

const plans = [
  {
    id: "starter",
    name: "Starter",
    priceKz: 0,
    features: ["5 projectos", "3 membros", "Kanban básico", "Suporte por e-mail"],
    current: false,
  },
  {
    id: "pro",
    name: "Pro",
    priceKz: 15000,
    features: [
      "Projectos ilimitados",
      "10 membros",
      "Relatórios avançados",
      "Logs de actividade",
      "Suporte prioritário",
    ],
    current: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceKz: 45000,
    features: [
      "Tudo no Pro",
      "Membros ilimitados",
      "SSO / Auth0",
      "Auditoria avançada",
      "SLA garantido",
      "Gestor dedicado",
    ],
    current: false,
  },
];

const invoices = [
  { id: "INV-001", date: "01/06/2026", amount: "15.000 Kz", status: "Pago" },
  { id: "INV-002", date: "01/05/2026", amount: "15.000 Kz", status: "Pago" },
  { id: "INV-003", date: "01/04/2026", amount: "15.000 Kz", status: "Pago" },
];

export const BillingPage = () => {
  const { database } = useWorkspace();
  const { showToast } = useToast();

  const memberCount = database.users.length;
  const projectCount = database.projects.length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Faturação e Planos"
        description="Gestão da subscrição, pagamentos e limites do workspace."
      />

      {/* Current usage */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Plano actual",    value: "Pro",             accent: true },
          { label: "Membros activos", value: `${memberCount}`,  accent: false },
          { label: "Projectos",       value: `${projectCount}`, accent: false },
          { label: "Próx. renovação", value: "01/07/2026",      accent: false },
        ].map(({ label, value, accent }) => (
          <Card key={label} className="text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p
              className={[
                "mt-1 text-xl font-bold",
                accent
                  ? "text-brand-600 dark:text-brand-400"
                  : "text-slate-900 dark:text-white",
              ].join(" ")}
            >
              {value}
            </p>
          </Card>
        ))}
      </div>

      {/* Plans */}
      <div>
        <p className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          Planos disponíveis
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={[
                "relative rounded-3xl border p-6 transition",
                plan.current
                  ? "border-brand-400 bg-brand-50 dark:border-brand-500 dark:bg-brand-500/10"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900",
              ].join(" ")}
            >
              {plan.current && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-0.5 text-[11px] font-semibold text-white">
                  Plano actual
                </span>
              )}
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  {plan.id === "enterprise" && (
                    <Zap className="h-5 w-5 text-amber-500" />
                  )}
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{plan.name}</p>
                </div>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {plan.priceKz === 0 ? "Grátis" : `${plan.priceKz.toLocaleString("pt-AO")} Kz`}
                  {plan.priceKz > 0 && (
                    <span className="text-sm font-normal text-slate-500">/mês</span>
                  )}
                </p>
              </div>
              <ul className="mb-6 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.current ? "secondary" : "primary"}
                className="w-full"
                disabled={plan.current}
                onClick={() =>
                  showToast({
                    title: "Plano seleccionado",
                    description: `Para actualizar para ${plan.name}, contacte o suporte.`,
                    variant: "info",
                  })
                }
              >
                {plan.current ? "Plano activo" : "Seleccionar"}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Payment method */}
      <Card>
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Método de pagamento
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              showToast({
                title: "Em breve",
                description: "A gestão de métodos de pagamento estará disponível em breve.",
                variant: "info",
              })
            }
          >
            Actualizar
          </Button>
        </div>
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex h-10 w-14 items-center justify-center rounded-lg bg-white shadow dark:bg-slate-800">
            <CreditCard className="h-5 w-5 text-slate-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              •••• •••• •••• 4242
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Expira 12/2028</p>
          </div>
          <div className="ml-auto">
            <Badge tone="success">Activo</Badge>
          </div>
        </div>
      </Card>

      {/* Invoices */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Histórico de facturas
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                {["Nº Factura", "Data", "Valor", "Estado", ""].map((h) => (
                  <th
                    key={h}
                    className="pb-3 pr-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-b border-slate-50 last:border-0 dark:border-slate-800/50"
                >
                  <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                    {inv.id}
                  </td>
                  <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">{inv.date}</td>
                  <td className="py-3 pr-4 text-slate-700 dark:text-slate-200">{inv.amount}</td>
                  <td className="py-3 pr-4">
                    <Badge tone="success">{inv.status}</Badge>
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() =>
                        showToast({
                          title: "Download",
                          description: "Factura enviada para o seu e-mail.",
                          variant: "success",
                        })
                      }
                      className="flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
