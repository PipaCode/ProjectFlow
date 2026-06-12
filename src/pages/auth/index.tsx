import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, Mail, User2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button, Card, TextInput } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { AuthLayout } from "@/layouts/AuthLayout";
import { isAuth0Configured } from "@/services/auth0-config";
import type { LoginFormValues, RegisterFormValues } from "@/types";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const loginSchema = z.object({
  email: z.string().email("Introduza um e-mail válido."),
  password: z.string().min(8, "A palavra-passe deve ter pelo menos 8 caracteres."),
  remember: z.boolean(),
});
type LoginSchema = z.infer<typeof loginSchema>;

const registerSchema = z.object({
  name: z.string().min(3, "Introduza o nome completo."),
  email: z.string().email("Introduza um e-mail válido."),
  password: z.string().min(8, "A palavra-passe deve ter pelo menos 8 caracteres."),
  title: z.string().min(2, "Indique a sua função."),
});
type RegisterSchema = z.infer<typeof registerSchema>;

const forgotSchema = z.object({
  email: z.string().email("Introduza um e-mail válido."),
});
type ForgotSchema = z.infer<typeof forgotSchema>;

// ---------------------------------------------------------------------------
// Login page
// ---------------------------------------------------------------------------

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuth0 } = useAuth();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@projectflow.ao",
      password: "ProjectFlow@123",
      remember: true,
    },
  });

  // Auth0 mode: single button triggers redirect to Universal Login
  if (isAuth0) {
    return (
      <AuthLayout>
        <Card className="w-full max-w-xl p-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-slate-950 dark:text-white">
              Bem-vindo de volta
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Clique abaixo para entrar com a sua conta Auth0.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <Button
              className="w-full"
              size="lg"
              onClick={() => void login({ email: "", password: "" } as LoginFormValues)}
            >
              Entrar com Auth0
            </Button>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Ainda não tem conta?{" "}
              <Link className="font-semibold text-brand-600" to="/register">
                Criar conta agora
              </Link>
            </p>
          </div>
        </Card>
      </AuthLayout>
    );
  }

  // Local demo mode: classic email/password form
  return (
    <AuthLayout>
      <Card className="w-full max-w-xl p-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-slate-950 dark:text-white">
            Bem-vindo de volta
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Insira as suas credenciais para aceder ao dashboard executivo.
          </p>
        </div>

        <form
          className="mt-8 space-y-5"
          onSubmit={form.handleSubmit(async (values) => {
            try {
              await login(values as unknown as LoginFormValues);
              showToast({
                title: "Sessão iniciada",
                description: "ProjectFlow pronto para uso.",
                variant: "success",
              });
              navigate("/dashboard");
            } catch (error) {
              showToast({
                title: "Não foi possível entrar",
                description:
                  error instanceof Error ? error.message : "Tente novamente.",
                variant: "error",
              });
            }
          })}
        >
          <TextInput
            label="E-mail Corporativo"
            icon={<Mail className="h-4 w-4" />}
            placeholder="nome@empresa.ao"
            error={form.formState.errors.email?.message}
            {...form.register("email")}
          />

          <div className="space-y-2">
            <TextInput
              label="Palavra-passe"
              type={showPassword ? "text" : "password"}
              icon={<Lock className="h-4 w-4" />}
              placeholder="••••••••"
              error={form.formState.errors.password?.message}
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((c) => !c)}
              className="inline-flex items-center gap-2 text-xs font-medium text-brand-600"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              {showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
            </button>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-brand-600"
                {...form.register("remember")}
              />
              Manter sessão iniciada
            </label>
            <Link className="font-medium text-brand-600" to="/forgot-password">
              Esqueceu-se?
            </Link>
          </div>

          <Button
            className="w-full"
            size="lg"
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "A entrar..." : "Entrar"}
          </Button>
        </form>

        <div className="mt-6 rounded-2xl border border-dashed border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-100">
          Demo pronta: `admin@projectflow.ao` / `ProjectFlow@123`
        </div>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Ainda não tem conta?{" "}
          <Link className="font-semibold text-brand-600" to="/register">
            Criar conta agora
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
};

// ---------------------------------------------------------------------------
// Register page
// ---------------------------------------------------------------------------

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: registerUser, isAuth0 } = useAuth();
  const { showToast } = useToast();

  const form = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", title: "Colaborador" },
  });

  // Auth0 mode: redirect to Universal Login signup screen
  if (isAuth0) {
    return (
      <AuthLayout>
        <Card className="w-full max-w-xl p-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-slate-950 dark:text-white">
              Criar conta
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Será redirecionado para a página de registo seguro Auth0.
            </p>
          </div>
          <div className="mt-8 space-y-4">
            <Button
              className="w-full"
              size="lg"
              onClick={() =>
                void registerUser({
                  name: "",
                  email: "",
                  password: "",
                  title: "",
                } as RegisterFormValues)
              }
            >
              Criar conta com Auth0
            </Button>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Já tem conta?{" "}
              <Link className="font-semibold text-brand-600" to="/login">
                Entrar
              </Link>
            </p>
          </div>
        </Card>
      </AuthLayout>
    );
  }

  // Local demo mode
  return (
    <AuthLayout>
      <Card className="w-full max-w-xl p-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-slate-950 dark:text-white">
            Criar conta
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Registe a sua equipa e comece a organizar projectos com visibilidade
            total.
          </p>
        </div>

        <form
          className="mt-8 space-y-5"
          onSubmit={form.handleSubmit(async (values) => {
            try {
              await registerUser(values as unknown as RegisterFormValues);
              showToast({
                title: "Conta criada",
                description: "O seu workspace foi preparado com sucesso.",
                variant: "success",
              });
              navigate("/dashboard");
            } catch (error) {
              showToast({
                title: "Não foi possível criar conta",
                description:
                  error instanceof Error ? error.message : "Tente novamente.",
                variant: "error",
              });
            }
          })}
        >
          <TextInput
            label="Nome completo"
            icon={<User2 className="h-4 w-4" />}
            placeholder="Ana Paula"
            error={form.formState.errors.name?.message}
            {...form.register("name")}
          />
          <TextInput
            label="E-mail corporativo"
            icon={<Mail className="h-4 w-4" />}
            placeholder="ana@empresa.ao"
            error={form.formState.errors.email?.message}
            {...form.register("email")}
          />
          <TextInput
            label="Função"
            icon={<User2 className="h-4 w-4" />}
            placeholder="Gestor de Projectos"
            error={form.formState.errors.title?.message}
            {...form.register("title")}
          />
          <TextInput
            label="Palavra-passe"
            type="password"
            icon={<Lock className="h-4 w-4" />}
            placeholder="••••••••"
            error={form.formState.errors.password?.message}
            {...form.register("password")}
          />
          <Button
            className="w-full"
            size="lg"
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "A criar..." : "Criar conta"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Já tem conta?{" "}
          <Link className="font-semibold text-brand-600" to="/login">
            Entrar
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
};

// ---------------------------------------------------------------------------
// Forgot-password page
// ---------------------------------------------------------------------------

export const ForgotPasswordPage = () => {
  const { resetPassword, isAuth0 } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const form = useForm<ForgotSchema>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  // Auth0 mode: redirect to Universal Login forgot-password screen
  if (isAuth0) {
    return (
      <AuthLayout>
        <Card className="w-full max-w-xl p-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-slate-950 dark:text-white">
              Recuperar acesso
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Será redirecionado para redefinir a sua palavra-passe via Auth0.
            </p>
          </div>
          <div className="mt-8 space-y-4">
            <Button
              className="w-full"
              size="lg"
              onClick={() => void resetPassword("")}
            >
              Recuperar palavra-passe
            </Button>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              <Link className="font-semibold text-brand-600" to="/login">
                Voltar para o login
              </Link>
            </p>
          </div>
        </Card>
      </AuthLayout>
    );
  }

  // Local demo mode
  return (
    <AuthLayout>
      <Card className="w-full max-w-xl p-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-slate-950 dark:text-white">
            Recuperar acesso
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Receba instruções para redefinir a sua palavra-passe com segurança.
          </p>
        </div>

        <form
          className="mt-8 space-y-5"
          onSubmit={form.handleSubmit(async (values) => {
            try {
              await resetPassword(values.email);
              showToast({
                title: "Instruções enviadas",
                description: "Verifique a sua caixa de entrada.",
                variant: "success",
              });
              navigate("/login");
            } catch (error) {
              showToast({
                title: "Erro ao recuperar acesso",
                description:
                  error instanceof Error ? error.message : "Tente novamente.",
                variant: "error",
              });
            }
          })}
        >
          <TextInput
            label="E-mail corporativo"
            icon={<Mail className="h-4 w-4" />}
            placeholder="nome@empresa.ao"
            error={form.formState.errors.email?.message}
            {...form.register("email")}
          />
          <Button
            className="w-full"
            size="lg"
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "A enviar..." : "Enviar instruções"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          <Link className="font-semibold text-brand-600" to="/login">
            Voltar para o login
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
};
