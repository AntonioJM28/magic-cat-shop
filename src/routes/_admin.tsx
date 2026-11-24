import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { adminApi } from "@/lib/api/admin.api";
import { AdminLayout } from "@/components/admin/AdminLayout";

export const Route = createFileRoute("/_admin")({
  component: AdminRoot,
});

function AdminRoot() {
  const navigate = useNavigate();
  const me = useQuery({
    queryKey: ["admin", "me"],
    queryFn: ({ signal }) => adminApi.me(signal),
    retry: false,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (!me.isLoading && !me.isFetching && !me.isError && me.data?.user == null) {
      void navigate({ to: "/admin/login" });
    }
  }, [me.isLoading, me.isFetching, me.isError, me.data?.user, navigate]);

  if (me.isLoading || me.isFetching) {
    return (
      <div className="grid min-h-screen place-items-center text-sm font-semibold text-slate-400">
        Verificando sesión administrativa…
      </div>
    );
  }

  if (me.isError) {
    return (
      <div className="grid min-h-screen place-items-center px-6">
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-destructive"
        >
          No se pudo verificar la sesión administrativa.
        </p>
      </div>
    );
  }

  if (!me.data?.user) {
    return null;
  }

  return (
    <AdminLayout admin={me.data.user}>
      <Outlet />
    </AdminLayout>
  );
}
