import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";
import { adminApi } from "@/lib/api/admin.api";
import type { DashboardData } from "@/server/domain/admin-types";
import { AdminEmptyState, AdminPanel, AdminProductImage } from "@/components/admin/AdminPrimitives";

export const Route = createFileRoute("/_admin/admin/")({
  head: () => ({ meta: [{ title: "Dashboard — Magic Cat" }] }),
  component: DashboardPage,
});

const money = (value: number) =>
  new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency: "BOB",
    maximumFractionDigits: 2,
  }).format(value);

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("es-BO", { day: "2-digit", month: "short", year: "numeric" }).format(
        date,
      );
}

function percentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? "0%" : "Nuevo";
  const value = ((current - previous) / previous) * 100;
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function DashboardPage() {
  const dashboard = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async ({ signal }) => (await adminApi.dashboard(signal)).data,
  });
  const data = dashboard.data;

  return (
    <div className="mx-auto max-w-[1440px] space-y-7">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">RESUMEN DEL NEGOCIO</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Una mirada rápida al estado actual de Magic Cat.
          </p>
        </div>
        <p className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-500">
          {new Intl.DateTimeFormat("es-BO", { month: "long", year: "numeric" }).format(new Date())}
        </p>
      </div>

      {dashboard.isLoading ? (
        <LoadingState />
      ) : dashboard.isError ? (
        <ErrorState message={dashboard.error.message} />
      ) : data ? (
        <DashboardContent data={data} />
      ) : null}
    </div>
  );
}

function DashboardContent({ data }: { data: DashboardData }) {
  const { summary } = data;
  return (
    <>
      <div className="grid grid-cols-4 gap-5">
        <KpiCard
          label="Ingresos vendidos del mes"
          value={money(summary.currentRevenue)}
          change={percentChange(summary.currentRevenue, summary.previousRevenue)}
          note="vs. mes anterior · Bs"
          icon={<CircleDollarSign size={20} />}
          tint="bg-rose-50 text-primary"
        />
        <KpiCard
          label="Ventas del mes"
          value={summary.currentSales.toLocaleString("es-BO")}
          change={percentChange(summary.currentSales, summary.previousSales)}
          note="vs. mes anterior"
          icon={<ShoppingBag size={20} />}
          tint="bg-violet-50 text-violet-600"
        />
        <KpiCard
          label="Productos activos"
          value={summary.activeProducts.toLocaleString("es-BO")}
          note="disponibles en catálogo"
          icon={<Boxes size={20} />}
          tint="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Stock crítico"
          value={summary.criticalStock.toLocaleString("es-BO")}
          note="en o bajo el mínimo"
          icon={<AlertTriangle size={20} />}
          tint="bg-amber-50 text-amber-600"
          alert={summary.criticalStock > 0}
        />
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-sm leading-relaxed text-amber-900">
        <span className="font-bold">Importante:</span> los ingresos representan el total vendido en
        ventas no canceladas, no dinero confirmado como cobrado. El sistema todavía no define qué
        estados de <code className="rounded bg-amber-100 px-1">pagos.estado</code> equivalen a un
        cobro efectivo.
      </div>

      <div className="grid grid-cols-[1.25fr_0.85fr] gap-5">
        <AdminPanel
          title="Últimas ventas"
          subtitle="Actividad reciente · hasta 5 registros"
          action={
            <span className="text-xs font-semibold text-slate-400">
              Ventas detalladas · Próximamente
            </span>
          }
        >
          {data.latestSales.length === 0 ? (
            <AdminEmptyState text="Todavía no hay ventas registradas." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[690px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wide text-slate-400">
                    <th className="px-3 py-3">ID</th>
                    <th className="px-3 py-3">Cliente</th>
                    <th className="px-3 py-3">Fecha</th>
                    <th className="px-3 py-3 text-right">Total</th>
                    <th className="px-3 py-3">Venta</th>
                    <th className="px-3 py-3">Pago</th>
                  </tr>
                </thead>
                <tbody>
                  {data.latestSales.map((sale) => (
                    <tr key={sale.id} className="border-b border-slate-50 last:border-0">
                      <td className="px-3 py-4 font-bold text-primary">#{sale.id}</td>
                      <td className="max-w-[155px] truncate px-3 py-4 font-semibold">
                        {sale.clientName}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-slate-500">
                        {formatDate(sale.date)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-right font-bold">
                        {money(sale.total)}
                      </td>
                      <td className="px-3 py-4">
                        <StatusLabel value={sale.saleStatus} />
                      </td>
                      <td className="px-3 py-4">
                        <StatusLabel value={sale.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminPanel>

        <AdminPanel title="Productos más vendidos" subtitle="Unidades vendidas este mes">
          {data.topProducts.length === 0 ? (
            <AdminEmptyState text="Aún no hay ventas de productos este mes." />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                  <span className="w-5 text-xs font-bold text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <AdminProductImage src={product.imageUrl} name={product.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{product.name}</p>
                    <p className="truncate text-xs text-slate-400">
                      {product.category} · {product.units} u.
                    </p>
                  </div>
                  <span className="whitespace-nowrap text-xs font-bold">
                    {money(product.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </AdminPanel>
      </div>

      <AdminPanel
        title="Alertas de inventario"
        subtitle="Productos activos en su mínimo o por debajo"
      >
        {data.inventoryAlerts.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-5 text-sm font-semibold text-emerald-700">
            <PackageCheck size={20} /> No hay productos que requieran reposición.
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-3">
            {data.inventoryAlerts.map((product) => {
              const urgent = product.criticality === "urgent";
              return (
                <div
                  key={product.id}
                  className={`rounded-2xl border p-4 ${urgent ? "border-rose-200 bg-rose-50/70" : "border-amber-200 bg-amber-50/70"}`}
                >
                  <div className="flex items-center gap-3">
                    <AdminProductImage src={product.imageUrl} name={product.name} />
                    <p className="line-clamp-2 text-sm font-bold">{product.name}</p>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <p className="text-sm text-slate-500">
                      Stock <span className="font-bold text-slate-800">{product.stock}</span>
                      <span className="block text-xs">Mínimo: {product.minimumStock}</span>
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${urgent ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"}`}
                    >
                      {urgent ? "Urgente" : "Stock bajo"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminPanel>
    </>
  );
}

function KpiCard({
  label,
  value,
  change,
  note,
  icon,
  tint,
  alert,
}: {
  label: string;
  value: string;
  change?: string;
  note: string;
  icon: React.ReactNode;
  tint: string;
  alert?: boolean;
}) {
  const isPositive = change?.startsWith("+");
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
      <div className="flex items-start justify-between">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tint}`}>{icon}</span>
      </div>
      <p className="mt-4 truncate font-display text-2xl font-bold" title={value}>
        {value}
      </p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {change && (
          <span
            className={`inline-flex items-center gap-0.5 font-bold ${isPositive ? "text-emerald-600" : change.startsWith("-") ? "text-rose-600" : "text-slate-500"}`}
          >
            {isPositive ? (
              <ArrowUpRight size={14} />
            ) : change.startsWith("-") ? (
              <ArrowDownRight size={14} />
            ) : null}
            {change}
          </span>
        )}
        <span className={alert ? "font-semibold text-amber-700" : "text-slate-400"}>{note}</span>
      </div>
    </div>
  );
}

function StatusLabel({ value }: { value: string }) {
  return (
    <span
      title={value}
      className="inline-block max-w-[110px] truncate rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"
    >
      {value || "Sin estado"}
    </span>
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm font-semibold text-slate-400">
      Cargando indicadores…
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm font-semibold text-destructive"
    >
      No se pudo cargar el dashboard: {message}
    </p>
  );
}
