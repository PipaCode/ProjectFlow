import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, Card, PageHeader, TextInput } from "@/components/ui/primitives";
import { useToast } from "@/hooks/useToast";

const STORAGE_KEY = "projectflow-settings";

const schema = z.object({
  companyName: z.string().min(2, "Indique o nome da empresa."),
  timezone: z.string().min(2, "Indique a timezone."),
  notificationsEnabled: z.boolean(),
  digestEnabled: z.boolean(),
});

type SettingsSchema = z.infer<typeof schema>;

export const SettingsPage = () => {
  const { showToast } = useToast();
  const form = useForm<SettingsSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: "ProjectFlow Workspace",
      timezone: "Africa/Luanda",
      notificationsEnabled: true,
      digestEnabled: false,
    },
  });

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        form.reset(JSON.parse(raw) as SettingsSchema);
      } catch {
        // ignore
      }
    }
  }, [form]);

  return (
    <div className="space-y-8">
      <PageHeader title="Configurações" description="Preferências do workspace, notificações e parâmetros operacionais." />

      <Card className="max-w-2xl space-y-6">
        <form
          className="space-y-5"
          onSubmit={form.handleSubmit(async (values) => {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
            showToast({ title: "Configurações guardadas", description: "As preferências foram actualizadas.", variant: "success" });
          })}
        >
          <TextInput label="Empresa" placeholder="Nome da empresa" error={form.formState.errors.companyName?.message} {...form.register("companyName")} />
          <TextInput label="Timezone" placeholder="Africa/Luanda" error={form.formState.errors.timezone?.message} {...form.register("timezone")} />

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" {...form.register("notificationsEnabled")} />
              Activar notificações no produto
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" {...form.register("digestEnabled")} />
              Resumo semanal por e-mail (breve)
            </label>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Save className="h-4 w-4" />
              Guardar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
