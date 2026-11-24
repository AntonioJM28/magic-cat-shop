import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PawPrint, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { adminApi } from "@/lib/api/admin.api";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Acceso administrativo — Magic Cat" }] }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useMutation({
    mutationFn: () => adminApi.login(email.trim(), password),
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: ["admin", "me"] });
      const session = await queryClient.fetchQuery({
        queryKey: ["admin", "me"],
        queryFn: () => adminApi.me(),
        staleTime: 0,
      });
      if (!session.user) {
        throw new Error("El servidor aceptó el acceso, pero no confirmó la sesión del navegador.");
      }
      await navigate({ to: "/admin" });
    },
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    login.mutate();
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-rose-50 via-[#fffaf4] to-violet-50 px-6 py-12">
      <div className="w-full max-w-[440px] rounded-[2rem] border border-white bg-white p-9 shadow-xl shadow-rose-900/5">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
          <PawPrint size={26} />
        </div>
        <p className="mt-6 text-center text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Magic Cat · Administración
        </p>
        <h1 className="mt-2 text-center font-display text-3xl font-bold">Bienvenido de vuelta</h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Ingresa con tu cuenta de encargado para continuar.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-semibold">
            Correo electrónico
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="encargado@magiccat.com"
            />
          </label>
          <label className="block text-sm font-semibold">
            Contraseña
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="Tu contraseña"
            />
          </label>
          {login.isError && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-destructive"
            >
              {login.error.message}
            </p>
          )}
          <button
            type="submit"
            disabled={login.isPending}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            <ShieldCheck size={17} />
            {login.isPending ? "Verificando…" : "Ingresar al panel"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
          Solo las cuentas de encargado activas pueden acceder a la información administrativa.
        </p>
      </div>
    </div>
  );
}
