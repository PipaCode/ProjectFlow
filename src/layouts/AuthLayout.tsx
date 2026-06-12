import { Rocket } from "lucide-react";
import type { ReactNode } from "react";

export const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden bg-slate-950 px-10 py-12 text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.35),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(34,197,94,0.18),_transparent_30%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 shadow-lg shadow-brand-700/40">
              <Rocket className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xl font-semibold">ProjectFlow</p>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Gestão corporativa</p>
            </div>
          </div>

          <div className="space-y-6">
            <h1 className="max-w-xl text-5xl font-bold leading-tight">
              Acelere a sua produtividade com uma operação visual, colaborativa e preparada para escala.
            </h1>
            <p className="max-w-lg text-base leading-7 text-slate-300">
              ProjectFlow centraliza projectos, tarefas, equipa, relatórios e decisões críticas num único workspace premium.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["24", "Projectos activos"],
                ["142", "Tarefas rastreadas"],
                ["94%", "Visibilidade operacional"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                  <p className="text-3xl font-bold">{value}</p>
                  <p className="mt-2 text-sm text-slate-300">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <p className="text-sm text-slate-300">Credenciais demo</p>
            <p className="mt-2 text-lg font-semibold">admin@projectflow.ao</p>
            <p className="text-sm text-slate-400">ProjectFlow@123</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">{children}</div>
    </div>
  </div>
);
