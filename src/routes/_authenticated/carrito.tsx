import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "@/lib/api/cart.api";
import { salesApi } from "@/lib/api/sales.api";
import { CartItemRow } from "@/components/CartItem";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/carrito")({
  head: () => ({ meta: [{ title: "Carrito — Magic Cat Gift" }] }),
  component: CartPage,
});

function formatPrice(v: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(v);
}

function CartPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const cart = useQuery({ queryKey: ["cart"], queryFn: () => cartApi.get() });

  const checkout = useMutation({
    mutationFn: () => salesApi.checkout(),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["sales"] });
      navigate({ to: "/compra-exitosa/$saleId", params: { saleId: String(data.sale.id) } });
    },
    onError: (e: Error) => setError(e.message),
  });

  if (cart.isLoading) return <div className="mx-auto max-w-4xl px-4 py-10">Cargando…</div>;

  const items = cart.data?.items ?? [];
  const total = cart.data?.total ?? 0;
  const empty = items.length === 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold md:text-4xl">Tu carrito 🛍️</h1>

      {empty ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-10 text-center">
          <p className="text-6xl">🛒</p>
          <p className="mt-4 font-display text-xl">Tu carrito está vacío</p>
          <Link
            to="/catalogo"
            className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {items.map((it) => (
              <CartItemRow key={it.id} item={it} />
            ))}
          </div>
          <aside className="rounded-3xl border border-border bg-card p-6 shadow-sm h-fit">
            <h2 className="font-display text-lg font-bold">Resumen</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Productos</span>
                <span className="font-semibold">{items.reduce((a, i) => a + i.quantity, 0)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3">
                <span className="font-display text-base">Total</span>
                <span className="font-display text-xl font-bold text-primary">{formatPrice(total)}</span>
              </div>
            </div>
            {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
            <button
              onClick={() => {
                setError(null);
                checkout.mutate();
              }}
              disabled={checkout.isPending}
              className="mt-5 w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-90 disabled:opacity-60"
            >
              {checkout.isPending ? "Procesando…" : "✨ Confirmar compra"}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
