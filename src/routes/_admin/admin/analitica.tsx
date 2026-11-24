import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";
import { adminApi } from "@/lib/api/admin.api";
import type { AnalyticsPeriod, AnalyticsSort, AnalyticsData } from "@/server/domain/admin-types";
import { AdminEmptyState, AdminPanel, AdminProductImage } from "@/components/admin/AdminPrimitives";

export const Route = createFileRoute("/_admin/admin/analitica")({
  head: () => ({ meta: [{ title: "Analítica — Magic Cat" }] }),
  component: AnalyticsPage,
});

const money = (value: number) =>
  new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency: "BOB",
    maximumFractionDigits: 2,
  }).format(value);

const compactMoney = (value: number) =>
  new Intl.NumberFormat("es-BO", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

const chartColors = ["#ee6680", "#9875d1", "#57b99a", "#f0b34e", "#65a9dc", "#e38bc2"];

function dateInput(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function AnalyticsPage() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("30d");
  const [start, setStart] = useState(() => dateInput(-29));
  const [end, setEnd] = useState(() => dateInput(0));
  const [limit, setLimit] = useState<5 | 10 | 20>(5);
  const [sort, setSort] = useState<AnalyticsSort>("units");
  const validCustomRange = period !== "custom" || (Boolean(start && end) && start <= end);

  const analytics = useQuery({
    queryKey: ["admin", "analytics", { period, start, end, limit, sort }],
    queryFn: async ({ signal }) =>
      (
        await adminApi.analytics({
          period,
          start: period === "custom" ? start : undefined,
          end: period === "custom" ? end : undefined,
          limit,
          sort,
          signal,
        })
      ).data,
    enabled: validCustomRange,
  });
  const data = analytics.data;

  return (
    <div className="mx-auto max-w-[1440px] space-y-7">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="text-sm font-semibold text-primary">ANÁLISIS DEL NEGOCIO</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Analítica</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tendencias, demanda e inventario para decidir con datos.
          </p>
        </div>
        <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-white p-3">
          <label className="text-xs font-bold text-slate-500">
            Período
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value as AnalyticsPeriod)}
              className="mt-1 block h-10 min-w-40 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none focus:border-primary"
            >
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
              <option value="6m">Últimos 6 meses</option>
              <option value="1y">Último año</option>
              <option value="custom">Rango personalizado</option>
            </select>
          </label>
          {period === "custom" && (
            <>
              <label className="text-xs font-bold text-slate-500">
                Desde
                <input
                  type="date"
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                  className="mt-1 block h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none focus:border-primary"
                />
              </label>
              <label className="text-xs font-bold text-slate-500">
                Hasta
                <input
                  type="date"
                  value={end}
                  onChange={(event) => setEnd(event.target.value)}
                  className="mt-1 block h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none focus:border-primary"
                />
              </label>
            </>
          )}
        </div>
      </div>

      {!validCustomRange ? (
        <p
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800"
        >
          El rango personalizado requiere fechas válidas y la fecha inicial no puede ser posterior a
          la final.
        </p>
      ) : analytics.isLoading ? (
        <LoadingState />
      ) : analytics.isError ? (
        <ErrorState message={analytics.error.message} />
      ) : data ? (
        <AnalyticsContent
          data={data}
          limit={limit}
          sort={sort}
          onLimitChange={setLimit}
          onSortChange={setSort}
        />
      ) : null}
    </div>
  );
}

function AnalyticsContent({
  data,
  limit,
  sort,
  onLimitChange,
  onSortChange,
}: {
  data: AnalyticsData;
  limit: 5 | 10 | 20;
  sort: AnalyticsSort;
  onLimitChange: (value: 5 | 10 | 20) => void;
  onSortChange: (value: AnalyticsSort) => void;
}) {
  const risks = data.inventory.filter((item) => item.criticality !== "sufficient").slice(0, 5);
  const periodLabel = `${formatDate(data.period.start)} — ${formatDate(data.period.end)}`;

  return (
    <>
      <p className="text-xs font-medium text-slate-400">
        Período analizado: {periodLabel}. Comparación: período inmediatamente anterior de igual
        duración.
      </p>

      <div className="grid grid-cols-3 gap-5">
        <MetricCard
          title="Ingresos vendidos"
          value={money(data.summary.revenue)}
          detail={`Período anterior: ${money(data.summary.previousRevenue)}`}
          color="text-primary"
        />
        <MetricCard
          title="Ventas efectivas"
          value={data.summary.sales.toLocaleString("es-BO")}
          detail={`Período anterior: ${data.summary.previousSales.toLocaleString("es-BO")}`}
          color="text-violet-600"
        />
        <MetricCard
          title="Ticket promedio"
          value={money(data.summary.averageTicket)}
          detail="Ingresos vendidos ÷ ventas no canceladas"
          color="text-emerald-600"
        />
      </div>

      <div className="grid grid-cols-2 gap-5">
        <AdminPanel
          title="Evolución de ingresos"
          subtitle="Importe vendido frente al período anterior"
        >
          {data.trends.length === 0 ||
          (data.summary.revenue === 0 && data.summary.previousRevenue === 0) ? (
            <AdminEmptyState text="No hay ingresos registrados en este período." />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trends} margin={{ top: 10, right: 12, left: 8, bottom: 4 }}>
                  <CartesianGrid stroke="#edf0f4" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickFormatter={formatAxisLabel}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <YAxis
                    tickFormatter={compactMoney}
                    tickLine={false}
                    axisLine={false}
                    width={55}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <Tooltip
                    formatter={(value) => money(Number(value))}
                    labelFormatter={(label) => formatDate(String(label))}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Período actual"
                    stroke="#ee6680"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="previousRevenue"
                    name="Período anterior"
                    stroke="#cbd5e1"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </AdminPanel>

        <AdminPanel
          title="Evolución de ventas"
          subtitle="Cantidad de ventas frente al período anterior"
        >
          {data.trends.length === 0 ||
          (data.summary.sales === 0 && data.summary.previousSales === 0) ? (
            <AdminEmptyState text="No hay ventas registradas en este período." />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trends} margin={{ top: 10, right: 12, left: 8, bottom: 4 }}>
                  <CartesianGrid stroke="#edf0f4" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickFormatter={formatAxisLabel}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <Tooltip labelFormatter={(label) => formatDate(String(label))} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    name="Período actual"
                    stroke="#9875d1"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="previousSales"
                    name="Período anterior"
                    stroke="#cbd5e1"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </AdminPanel>
      </div>

      <AdminPanel
        title="Detalle por categoría"
        subtitle="Unidades, ingresos por productos y participación en el período"
      >
        {data.categories.length === 0 ? (
          <AdminEmptyState text="No hay ventas por categoría en este período." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3">Categoría</th>
                  <th className="px-3 py-3 text-right">Unidades vendidas</th>
                  <th className="px-3 py-3 text-right">Ingresos</th>
                  <th className="px-3 py-3 text-right">Participación</th>
                </tr>
              </thead>
              <tbody>
                {data.categories.map((category) => (
                  <tr
                    key={category.id ?? category.name}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="px-3 py-3 font-semibold">{category.name}</td>
                    <td className="px-3 py-3 text-right">{category.units}</td>
                    <td className="px-3 py-3 text-right font-semibold">
                      {money(category.revenue)}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold">
                      {category.participation.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-sm leading-relaxed text-amber-900">
        Los importes reflejan <strong>ventas</strong> no canceladas (campo{" "}
        <code className="rounded bg-amber-100 px-1">ventas.total</code>), no cobros conciliados. El
        sistema todavía no define los estados de pago que representan dinero efectivamente recibido.
      </div>

      <div className="grid grid-cols-[1.25fr_0.75fr] gap-5">
        <AdminPanel title="Demanda por categoría" subtitle="Unidades vendidas por categoría">
          {data.categories.length === 0 ? (
            <AdminEmptyState text="No hay ventas por categoría en este período." />
          ) : (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.categories}
                  margin={{ top: 10, right: 16, left: 0, bottom: 36 }}
                >
                  <CartesianGrid stroke="#edf0f4" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    angle={-18}
                    textAnchor="end"
                    height={65}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={38}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="units"
                    name="Unidades"
                    fill="#ee6680"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AdminPanel>

        <AdminPanel
          title="Participación por categoría"
          subtitle="Porcentaje sobre los ingresos por productos"
        >
          {data.categories.length === 0 ? (
            <AdminEmptyState text="Sin datos para mostrar." />
          ) : (
            <>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.categories}
                      dataKey="revenue"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {data.categories.map((category, index) => (
                        <Cell
                          key={category.id ?? category.name}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => money(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {data.categories.slice(0, 5).map((category, index) => (
                  <div
                    key={category.id ?? category.name}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: chartColors[index % chartColors.length] }}
                      />
                      <span className="truncate font-semibold">{category.name}</span>
                    </span>
                    <span className="shrink-0 font-bold">{category.participation.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </AdminPanel>
      </div>

      <AdminPanel title="Ranking de productos" subtitle="Productos con ventas en el período">
        <div className="mb-4 flex gap-3">
          <label className="text-xs font-bold text-slate-500">
            Mostrar
            <select
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value) as 5 | 10 | 20)}
              className="ml-2 h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-primary"
            >
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={20}>Top 20</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-500">
            Ordenar por
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value as AnalyticsSort)}
              className="ml-2 h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-primary"
            >
              <option value="units">Unidades vendidas</option>
              <option value="revenue">Ingresos generados</option>
            </select>
          </label>
        </div>
        {data.products.length === 0 ? (
          <AdminEmptyState text="No hay productos vendidos en este período." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3">#</th>
                  <th className="px-3 py-3">Producto</th>
                  <th className="px-3 py-3">Categoría</th>
                  <th className="px-3 py-3 text-right">Unidades</th>
                  <th className="px-3 py-3 text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody>
                {data.products.map((product, index) => (
                  <tr key={product.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-3 py-3 font-bold text-slate-400">{index + 1}</td>
                    <td className="px-3 py-3">
                      <ProductLabel name={product.name} imageUrl={product.imageUrl} />
                    </td>
                    <td className="px-3 py-3 text-slate-500">{product.category}</td>
                    <td className="px-3 py-3 text-right font-bold">{product.units}</td>
                    <td className="px-3 py-3 text-right font-bold">{money(product.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>

      <div className="grid grid-cols-[1.5fr_0.8fr] gap-5">
        <AdminPanel
          title="Inventario y reabastecimiento"
          subtitle="Cobertura = stock ÷ ventas diarias; el esquema no incluye plazos de reposición"
        >
          {data.inventory.length === 0 ? (
            <AdminEmptyState text="No hay productos activos para analizar." />
          ) : (
            <div className="max-h-[560px] overflow-auto">
              <table className="w-full min-w-[1050px] text-left text-xs">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-slate-100 font-bold uppercase tracking-wide text-slate-400">
                    <th className="px-2 py-3">Producto</th>
                    <th className="px-2 py-3">Categoría</th>
                    <th className="px-2 py-3 text-right">Stock</th>
                    <th className="px-2 py-3 text-right">Vendidas</th>
                    <th className="px-2 py-3 text-right">Prom./día</th>
                    <th className="px-2 py-3 text-right">Cobertura</th>
                    <th className="px-2 py-3 text-right">Mínimo</th>
                    <th className="px-2 py-3">Recomendación</th>
                  </tr>
                </thead>
                <tbody>
                  {data.inventory.map((item) => (
                    <tr key={item.id} className="border-b border-slate-50 last:border-0">
                      <td className="px-2 py-3 font-semibold">{item.name}</td>
                      <td className="px-2 py-3 text-slate-500">{item.category}</td>
                      <td className="px-2 py-3 text-right font-bold">{item.stock}</td>
                      <td className="px-2 py-3 text-right">{item.units}</td>
                      <td className="px-2 py-3 text-right">{item.averageDailySales.toFixed(2)}</td>
                      <td className="px-2 py-3 text-right">
                        {item.coverageDays == null ? "—" : `${item.coverageDays.toFixed(1)} d`}
                      </td>
                      <td className="px-2 py-3 text-right">{item.minimumStock}</td>
                      <td className="px-2 py-3">
                        <InventoryStatus label={item.recommendation} status={item.criticality} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminPanel>

        <AdminPanel
          title="Mayor riesgo de agotamiento"
          subtitle="Prioridad por criticidad y días de cobertura"
        >
          {risks.length === 0 ? (
            <div className="rounded-xl bg-emerald-50 px-4 py-6 text-sm font-semibold text-emerald-700">
              No hay productos activos bajo su stock mínimo.
            </div>
          ) : (
            <div className="space-y-3">
              {risks.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <span className="text-xs font-bold text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <ProductLabel name={item.name} imageUrl={null} />
                  <div className="ml-auto text-right">
                    <p
                      className={`text-xs font-bold ${item.criticality === "urgent" ? "text-rose-600" : "text-amber-600"}`}
                    >
                      {item.stock <= 0 ? "Agotado" : `${item.stock} en stock`}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {item.coverageDays == null
                        ? "Sin ventas en el período"
                        : `${item.coverageDays.toFixed(1)} días de cobertura`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminPanel>
      </div>
    </>
  );
}

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("es-BO", { day: "2-digit", month: "short", year: "numeric" }).format(
        date,
      );
}

function formatAxisLabel(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("es-BO", { day: "2-digit", month: "short" }).format(date);
}

function MetricCard({
  title,
  value,
  detail,
  color,
}: {
  title: string;
  value: string;
  detail: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <p className={`mt-3 font-display text-2xl font-bold ${color}`}>{value}</p>
      <p className="mt-2 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function ProductLabel({ name, imageUrl }: { name: string; imageUrl: string | null }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <AdminProductImage src={imageUrl} name={name} size="sm" />
      <span className="truncate font-semibold">{name}</span>
    </span>
  );
}

function InventoryStatus({
  label,
  status,
}: {
  label: string;
  status: "urgent" | "low" | "sufficient";
}) {
  const style =
    status === "urgent"
      ? "bg-rose-50 text-rose-700"
      : status === "low"
        ? "bg-amber-50 text-amber-700"
        : "bg-emerald-50 text-emerald-700";
  return (
    <span className={`inline-block rounded-full px-2 py-1 font-semibold ${style}`}>{label}</span>
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm font-semibold text-slate-400">
      Cargando analítica…
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm font-semibold text-destructive"
    >
      No se pudo cargar la analítica: {message}
    </p>
  );
}
