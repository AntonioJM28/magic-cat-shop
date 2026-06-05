import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { authApi } from "@/lib/api/auth.api";

export const Route = createFileRoute("/registro")({
  head: () => ({ meta: [{ title: "Crear cuenta — Magic Cat Gift" }] }),
  beforeLoad: async () => {
    try {
      const data = await authApi.me();
      if (data.user) throw redirect({ to: "/" });
    } catch (err) {
      if (err && typeof err === "object" && "isRedirect" in err) throw err;
    }
  },
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    telefono: "",
    direccion: "",
  });
  const [error, setError] = useState<string | null>(null);

  const register = useMutation({
    mutationFn: () => authApi.register(form),
    onSuccess: (data) => {
      qc.setQueryData(["auth", "me"], { user: data.user });
      navigate({ to: "/" });
    },
    onError: (e: Error) => setError(e.message),
  });

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold">Crear cuenta</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sumate a la magia ✨</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            register.mutate();
          }}
          className="mt-6 space-y-4"
        >
          <Field label="Nombre completo">
            <input required value={form.nombre} onChange={update("nombre")} className={input} />
          </Field>
          <Field label="Correo electrónico">
            <input required type="email" value={form.email} onChange={update("email")} className={input} />
          </Field>
          <Field label="Contraseña">
            <input required type="password" minLength={6} value={form.password} onChange={update("password")} className={input} />
          </Field>
          <Field label="Teléfono (opcional)">
            <input value={form.telefono} onChange={update("telefono")} className={input} />
          </Field>
          <Field label="Dirección (opcional)">
            <input value={form.direccion} onChange={update("direccion")} className={input} />
          </Field>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={register.isPending}
            className="w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-90 disabled:opacity-60"
          >
            {register.isPending ? "Creando…" : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Iniciá sesión
          </Link>
        </p>
      </div>
    </div>
  );
}

const input = "w-full rounded-2xl border border-border bg-background px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
