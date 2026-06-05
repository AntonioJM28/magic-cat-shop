import { api } from "./client";
import type { ProductDTO } from "./products.api";

export interface CartItemDTO {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  product?: ProductDTO;
  subtotal?: number;
}

export interface CartDTO {
  cart: { id: number; clientId: number; createdAt: string } | null;
  items: CartItemDTO[];
  total: number;
}

export const cartApi = {
  get: () => api<CartDTO>("/api/cart"),
  add: (productId: number, quantity = 1) =>
    api<CartDTO>("/api/cart/add", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    }),
  update: (productId: number, quantity: number) =>
    api<CartDTO>("/api/cart/update", {
      method: "PUT",
      body: JSON.stringify({ productId, quantity }),
    }),
  remove: (detailId: number) =>
    api<CartDTO>(`/api/cart/remove/${detailId}`, { method: "DELETE" }),
};
