import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/products.api";
import { cartApi } from "@/lib/api/cart.api";
import { authApi } from "@/lib/api/auth.api";
import { useState } from "react";

export const Route = createFileRoute("/producto/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Producto #${params.id} — Magic Cat Gift` },
      { name: "description", content: "Detalle de producto en Magic Cat Gift." },
    ],
  }),
  component: ProductPage,
});

function formatPrice(v: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(v);
}

function ProductPage() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const me = useQuery({ queryKey: ["auth", "me"], queryFn: () => authApi.me(), staleTime: 30_000 });
  const product = useQuery({ queryKey: ["product", id], queryFn: () => productsApi.byId(id) });

  const add = useMutation({
    mutationFn: () => cartApi.add(Number(id), qty),
    onSuccess: (data) => {
      qc.setQueryData(["cart"], data);
      setFeedback("¡Agregado al carrito! 🛍️");
    },
    onError: (e: Error) => setFeedback(e.message),
  });

  if (product.isLoading) return <div className="mx-auto max-w-6xl px-4 py-10">Cargando…</div>;
  if (product.isError || !product.data) return <div className="mx-auto max-w-6xl px-4 py-10 text-destructive">Producto no encontrado.</div>;

  const p = product.data.item;
  const isLogged = !!me.data?.user;
  const out = p.stock <= 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/catalogo" className="text-sm font-medium text-muted-foreground hover:text-foreground">
        ← Volver al catálogo
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-border bg-card aspect-square">
          {p.imageUrl ? (
            <img src={p.imageUrl} alt={p.nombre} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-8xl">🎁</div>
          )}
        </div>
        <div>
          {p.categoryName && (
            <span className="inline-block rounded-full bg-accent/40 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              {p.categoryName}
            </span>
          )}
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">{p.nombre}</h1>
          <p className="mt-3 text-3xl font-bold text-primary">{formatPrice(p.precio)}</p>
          {p.descripcion && (
            <p className="mt-4 text-muted-foreground whitespace-pre-line">{p.descripcion}</p>
          )}
          <p className="mt-4 text-sm">
            {out ? (
              <span className="font-semibold text-destructive">Sin stock</span>
            ) : (
              <span className="text-muted-foreground">Stock disponible: <b>{p.stock}</b></span>
            )}
          </p>

          {!out && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card p-1">
                <button
                  className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  type="button"
                >−</button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button
                  className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted"
                  onClick={() => setQty(Math.min(p.stock, qty + 1))}
                  type="button"
                >+</button>
              </div>

              {isLogged ? (
                <button
                  onClick={() => add.mutate()}
                  disabled={add.isPending}
                  className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-90 disabled:opacity-60"
                >
                  {add.isPending ? "Agregando…" : "🛍️ Agregar al carrito"}
                </button>
              ) : (
                <button
                  onClick={() => navigate({ to: "/login", search: { redirect: `/producto/${id}` } as never })}
                  className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-90"
                >
                  Iniciá sesión para comprar
                </button>
              )}
            </div>
          )}
          {feedback && (
            <p className="mt-4 text-sm font-medium text-accent-foreground">{feedback}</p>
          )}
        </div>
      </div>
    </div>
  );
}
