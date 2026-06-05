import { Link } from "@tanstack/react-router";
import type { ProductDTO } from "@/lib/api/products.api";

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(value);
}

export function ProductCard({ product }: { product: ProductDTO }) {
  const out = product.stock <= 0;
  return (
    <Link
      to="/producto/$id"
      params={{ id: String(product.id) }}
      className="group block rounded-3xl bg-card border border-border overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
    >
      <div className="aspect-square w-full overflow-hidden bg-muted">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.nombre}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-5xl">🎁</div>
        )}
      </div>
      <div className="p-4">
        {product.categoryName && (
          <span className="text-xs font-semibold uppercase tracking-wide text-accent-foreground/70">
            {product.categoryName}
          </span>
        )}
        <h3 className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-tight">
          {product.nombre}
        </h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
            {formatPrice(product.precio)}
          </span>
          {out ? (
            <span className="text-xs font-semibold text-destructive">Agotado</span>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">Stock: {product.stock}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
