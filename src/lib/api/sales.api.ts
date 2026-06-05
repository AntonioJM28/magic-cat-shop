import { api } from "./client";

export interface SaleDTO {
  id: number;
  fecha: string;
  total: number;
  estado: string;
  clientId: number;
}

export interface SaleDetailDTO {
  id: number;
  saleId: number;
  productId: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  productName?: string;
  imageUrl?: string | null;
}

export interface SaleViewDTO {
  sale: SaleDTO;
  details: SaleDetailDTO[];
}

export const salesApi = {
  list: () => api<{ items: SaleDTO[] }>("/api/sales"),
  checkout: () => api<{ sale: SaleDTO }>("/api/sales", { method: "POST" }),
  getById: (id: number | string) => api<SaleViewDTO>(`/api/sales/${id}`),
};
