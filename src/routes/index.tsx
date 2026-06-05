import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/products.api";
import { categoriesApi } from "@/lib/api/categories.api";
import { ProductCard } from "@/components/ProductCard";
import { authApi } from "@/lib/api/auth.api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Magic Cat Gift — Regalos mágicos para niños" },
      { name: "description", content: "Descubrí los mejores regalos para bebés y niños de hasta 8 años." },
    ],
  }),
  beforeLoad: async () => {
    try {
      const data = await authApi.me();
      if (!data.user) throw redirect({ to: "/login" });
    } catch (err) {
      if (err && typeof err === "object" && "isRedirect" in err) throw err;
      throw redirect({ to: "/login" });
    }
  },
  component: HomePage,
});

function HomePage() {
  const featured = useQuery({ queryKey: ["products", "featured"], queryFn: () => productsApi.featured() });
  const categories = useQuery({ queryKey: ["categories"], queryFn: () => categoriesApi.list() });

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-background to-accent/40">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary border border-border">
              ✨ Regalos mágicos
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight md:text-6xl">
              Sorpresas que <span className="text-primary">enamoran</span> a los más peques 🐾
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Juguetes, peluches y obsequios cuidadosamente seleccionados para niños y niñas de 0 a 8 años.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/catalogo"
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-90 transition"
              >
                Explorar catálogo
              </Link>
              <Link
                to="/carrito"
                className="rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-muted transition"
              >
                🛍️ Ver carrito
              </Link>
            </div>
          </div>
          <div className="relative hidden md:flex justify-center">
            <div className="absolute -top-6 -left-6 h-20 w-20 rounded-full bg-butter blur-2xl opacity-70" />
            <div className="absolute -bottom-8 right-2 h-28 w-28 rounded-full bg-lavender blur-2xl opacity-70" />
            <div className="relative grid place-items-center h-72 w-72 rounded-[3rem] bg-card border border-border shadow-xl text-9xl">
              🐱✨
            </div>
          </div>
        </div>
      </section>

      {categories.data?.items && categories.data.items.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="font-display text-2xl font-bold">Categorías</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {categories.data.items.slice(0, 8).map((c) => (
              <Link
                key={c.id}
                to="/catalogo"
                search={{ category: c.id } as never}
                className="rounded-2xl bg-card border border-border px-4 py-3 text-sm font-semibold hover:bg-muted hover:-translate-y-0.5 transition"
              >
                🎀 {c.nombre}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-bold">Productos destacados</h2>
          <Link to="/catalogo" className="text-sm font-semibold text-primary hover:underline">
            Ver todo →
          </Link>
        </div>
        {featured.isLoading ? (
          <p className="mt-6 text-muted-foreground">Cargando…</p>
        ) : featured.isError ? (
          <p className="mt-6 text-destructive">No pudimos cargar los productos.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.data?.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
            {featured.data?.items.length === 0 && (
              <p className="text-muted-foreground col-span-full">Pronto agregaremos productos.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
