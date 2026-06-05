import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { productsApi } from "@/lib/api/products.api";
import { categoriesApi } from "@/lib/api/categories.api";
import { ProductCard } from "@/components/ProductCard";
import { CategoryPill } from "@/components/CategoryPill";
import { z } from "zod";

const searchSchema = z.object({
  category: z.coerce.number().int().positive().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/catalogo")({
  head: () => ({
    meta: [
      { title: "Catálogo — Magic Cat Gift" },
      { name: "description", content: "Explorá todos nuestros regalos para niños y bebés." },
    ],
  }),
  validateSearch: searchSchema,
  component: CatalogoPage,
});

function CatalogoPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q ?? "");

  const categories = useQuery({ queryKey: ["categories"], queryFn: () => categoriesApi.list() });
  const products = useQuery({
    queryKey: ["products", { search: search.q ?? "", category: search.category ?? null }],
    queryFn: () => productsApi.list({ search: search.q, categoryId: search.category }),
  });

  const setCategory = (id?: number) =>
    navigate({ search: (s: z.infer<typeof searchSchema>) => ({ ...s, category: id }) });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ search: (s: z.infer<typeof searchSchema>) => ({ ...s, q: q.trim() || undefined }) });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold md:text-4xl">Catálogo</h1>
      <p className="mt-1 text-muted-foreground">Encontrá el regalo perfecto.</p>

      <form onSubmit={onSubmit} className="mt-6 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="🔍 Buscar productos…"
          className="flex-1 rounded-full border border-border bg-card px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90"
        >
          Buscar
        </button>
      </form>

      {categories.data?.items && (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          <CategoryPill
            category={null}
            active={!search.category}
            onClick={() => setCategory(undefined)}
          />
          {categories.data.items.map((c) => (
            <CategoryPill
              key={c.id}
              category={c}
              active={search.category === c.id}
              onClick={() => setCategory(c.id)}
            />
          ))}
        </div>
      )}

      <div className="mt-8">
        {products.isLoading ? (
          <p className="text-muted-foreground">Cargando…</p>
        ) : products.isError ? (
          <p className="text-destructive">Error cargando productos.</p>
        ) : products.data?.items.length === 0 ? (
          <p className="text-muted-foreground">No encontramos productos para esa búsqueda.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.data?.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
