import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/auth.api";
import { salesApi } from "@/lib/api/sales.api";

export const Route = createFileRoute("/_authenticated/configuracion")({
  head: () => ({ meta: [{ title: "Configuración — Magic Cat Gift" }] }),
  component: SettingsPage,
});

function formatPrice(v: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(v);
}

function SettingsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const me = useQuery({ queryKey: ["auth", "me"], queryFn: () => authApi.me() });
  const sales = useQuery({ queryKey: ["sales"], queryFn: () => salesApi.list() });

  const logout = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      qc.setQueryData(["auth", "me"], { user: null });
      qc.removeQueries({ queryKey: ["cart"] });
      navigate({ to: "/" });
    },
  });

  const user = me.data?.user;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold">Configuración</h1>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold">Mi cuenta</h2>
        {user ? (
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <Info label="Nombre" value={user.nombre} />
            <Info label="Email" value={user.email} />
            <Info label="Teléfono" value={user.telefono ?? "—"} />
            <Info label="Dirección" value={user.direccion ?? "—"} />
          </dl>
        ) : (
          <p className="text-muted-foreground">Cargando…</p>
        )}
        <button
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="mt-5 rounded-full border border-destructive/40 bg-destructive/10 px-5 py-2 text-sm font-semibold text-destructive hover:bg-destructive/20 disabled:opacity-60"
        >
          Cerrar sesión
        </button>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold">Historial de compras</h2>
        {sales.isLoading ? (
          <p className="mt-3 text-muted-foreground">Cargando…</p>
        ) : sales.data?.items.length === 0 ? (
          <p className="mt-3 text-muted-foreground">Aún no tenés compras.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {sales.data?.items.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold">Orden #{s.id}</p>
                  <p className="text-muted-foreground">{new Date(s.fecha).toLocaleString("es-AR")}</p>
                </div>
                <span className="font-bold text-primary">{formatPrice(s.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold">Sobre Magic Cat Gift</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tienda online de regalos para niños de 0 a 8 años. Curamos juguetes,
          peluches y sorpresas con mucho cariño. Versión MVP.
        </p>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
