import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { authApi } from "@/lib/api/auth.api";
import { z } from "zod";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Iniciar sesión — Magic Cat Gift" }] }),
  validateSearch: searchSchema,
  beforeLoad: async () => {
    try {
      const data = await authApi.me();
      if (data.user) throw redirect({ to: "/" });
    } catch (err) {
      if (err && typeof err === "object" && "isRedirect" in err) throw err;
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: () => authApi.login(email, password),
    onSuccess: (data) => {
      qc.setQueryData(["auth", "me"], { user: data.user });
      qc.invalidateQueries({ queryKey: ["cart"] });
      navigate({ to: search.redirect ?? "/" });
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold">Iniciar sesión</h1>
        <p className="mt-1 text-sm text-muted-foreground">Bienvenido de nuevo 🐾</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            login.mutate();
          }}
          className="mt-6 space-y-4"
        >
          <Field label="Correo electrónico">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>
          <Field label="Contraseña">
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={login.isPending}
            className="w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-90 disabled:opacity-60"
          >
            {login.isPending ? "Ingresando…" : "Iniciar sesión"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          ¿No tenés cuenta?{" "}
          <Link to="/registro" className="font-semibold text-primary hover:underline">
            Registrate
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
