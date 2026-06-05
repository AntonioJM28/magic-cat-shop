import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CartItemDTO } from "@/lib/api/cart.api";
import { cartApi } from "@/lib/api/cart.api";

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(value);
}

export function CartItemRow({ item }: { item: CartItemDTO }) {
  const qc = useQueryClient();
  const update = useMutation({
    mutationFn: ({ qty }: { qty: number }) => cartApi.update(item.productId, qty),
    onSuccess: (data) => qc.setQueryData(["cart"], data),
  });
  const remove = useMutation({
    mutationFn: () => cartApi.remove(item.id),
    onSuccess: (data) => qc.setQueryData(["cart"], data),
  });

  return (
    <div className="flex items-center gap-4 rounded-3xl bg-card border border-border p-4 shadow-sm">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-muted">
        {item.product?.imageUrl ? (
          <img src={item.product.imageUrl} alt={item.product?.nombre} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-3xl">🎁</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="line-clamp-1 font-display font-semibold">{item.product?.nombre ?? "Producto"}</p>
        <p className="text-sm text-muted-foreground">
          {formatPrice(item.product?.precio ?? 0)} c/u
        </p>
        <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-border bg-background p-1">
          <button
            className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted disabled:opacity-50"
            onClick={() => update.mutate({ qty: Math.max(0, item.quantity - 1) })}
            disabled={update.isPending}
            type="button"
          >
            −
          </button>
          <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
          <button
            className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted disabled:opacity-50"
            onClick={() => update.mutate({ qty: item.quantity + 1 })}
            disabled={update.isPending}
            type="button"
          >
            +
          </button>
        </div>
      </div>
      <div className="text-right">
        <p className="font-display text-lg font-bold text-primary">{formatPrice(item.subtotal ?? 0)}</p>
        <button
          onClick={() => remove.mutate()}
          disabled={remove.isPending}
          className="mt-1 text-xs font-medium text-destructive hover:underline disabled:opacity-50"
          type="button"
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}
