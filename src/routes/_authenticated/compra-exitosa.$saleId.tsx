import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { salesApi } from "@/lib/api/sales.api";

export const Route = createFileRoute("/_authenticated/compra-exitosa/$saleId")({
  head: () => ({ meta: [{ title: "¡Compra exitosa! — Magic Cat Gift" }] }),
  component: SuccessPage,
});

function formatPrice(v: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(v);
}

function SuccessPage() {
  const { saleId } = Route.useParams();
  const sale = useQuery({ queryKey: ["sales", saleId], queryFn: () => salesApi.getById(saleId) });

  if (sale.isLoading) return <div className="mx-auto max-w-3xl px-4 py-10">Cargando…</div>;
  if (sale.isError || !sale.data) return <div className="mx-auto max-w-3xl px-4 py-10 text-destructive">No encontramos la venta.</div>;

  const { sale: s, details } = sale.data;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="text-7xl">🎉</div>
        <h1 className="mt-3 font-display text-3xl font-bold">¡Gracias por tu compra!</h1>
        <p className="mt-1 text-muted-foreground">Tu orden #{s.id} fue registrada correctamente.</p>
      </div>

      <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold">Resumen</h2>
        <ul className="mt-4 divide-y divide-border">
          {details.map((d) => (
            <li key={d.id} className="flex items-center gap-4 py-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-muted">
                {d.imageUrl ? (
                  <img src={d.imageUrl} alt={d.productName} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-2xl">🎁</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="line-clamp-1 font-semibold">{d.productName ?? `Producto #${d.productId}`}</p>
                <p className="text-sm text-muted-foreground">
                  {d.cantidad} × {formatPrice(d.precioUnitario)}
                </p>
              </div>
              <span className="font-semibold">{formatPrice(d.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <span className="font-display text-lg">Total</span>
          <span className="font-display text-2xl font-bold text-primary">{formatPrice(s.total)}</span>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-3">
        <Link to="/catalogo" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          Seguir comprando
        </Link>
        <Link to="/" className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-muted">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
