import { api } from "./client";

export interface CategoryDTO {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
}

export const categoriesApi = {
  list: () => api<{ items: CategoryDTO[] }>("/api/categories"),
};
