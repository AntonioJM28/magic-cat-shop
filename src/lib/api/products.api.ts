import { api } from "./client";

export interface ProductDTO {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  imageUrl: string | null;
  activo: boolean;
  createdAt: string;
  categoryId: number | null;
  categoryName?: string | null;
}

export const productsApi = {
  list: (params: { search?: string; categoryId?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.categoryId) qs.set("category", String(params.categoryId));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return api<{ items: ProductDTO[] }>(`/api/products${suffix}`);
  },
  featured: () => api<{ items: ProductDTO[] }>("/api/products/featured"),
  byId: (id: number | string) => api<{ item: ProductDTO }>(`/api/products/${id}`),
};
