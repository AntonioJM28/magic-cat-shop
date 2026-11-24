import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, LayoutDashboard, LogOut, PawPrint } from "lucide-react";
import { adminApi } from "@/lib/api/admin.api";
import type { AdminUser } from "@/server/domain/types";

export function AdminLayout({ admin, children }: { admin: AdminUser; children: React.ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useMutation({
    mutationFn: () => adminApi.logout(),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["admin"] });
      void navigate({ to: "/admin/login" });
    },
  });

  return (
    <div className="min-h-screen bg-[#f7f7fa] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white px-5 py-6">
        <Link to="/admin" className="flex items-center gap-3 px-2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <PawPrint size={22} />
          </span>
          <span>
            <span className="block font-display text-lg font-bold leading-tight">Magic Cat</span>
            <span className="text-xs font-semibold tracking-wide text-slate-400">
              ADMINISTRACIÓN
            </span>
          </span>
        </Link>

        <nav className="mt-10 space-y-2" aria-label="Navegación administrativa">
          <Link
            to="/admin"
            activeOptions={{ exact: true }}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
            activeProps={{ className: "bg-rose-50 text-primary hover:bg-rose-50" }}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </Link>
          <Link
            to="/admin/analitica"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
            activeProps={{ className: "bg-rose-50 text-primary hover:bg-rose-50" }}
          >
            <BarChart3 size={18} />
            Analítica
          </Link>
        </nav>

        <div className="mt-auto rounded-2xl bg-secondary/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Sesión activa
          </p>
          <p className="mt-2 truncate text-sm font-bold">{admin.nombre}</p>
          <p className="truncate text-xs text-slate-500">{admin.email}</p>
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="mt-4 flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:text-primary disabled:opacity-50"
          >
            <LogOut size={16} />
            {logout.isPending ? "Cerrando sesión…" : "Cerrar sesión"}
          </button>
          {logout.isError && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              No se pudo cerrar la sesión. Intenta nuevamente.
            </p>
          )}
        </div>
      </aside>

      <div className="ml-64 min-h-screen">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-9 backdrop-blur">
          <div>
            <p className="text-sm font-semibold text-slate-500">Panel de control</p>
            <p className="font-display text-lg font-bold">Hola, {admin.nombre.split(" ")[0]}</p>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-rose-100 text-sm font-bold text-primary">
              {admin.nombre.charAt(0).toUpperCase()}
            </span>
            <span className="text-sm font-semibold">{admin.rol}</span>
          </div>
        </header>
        <main className="px-9 py-8">{children}</main>
      </div>
    </div>
  );
}
