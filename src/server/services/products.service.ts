import * as productsRepo from "../repositories/products.repository";
import { NotFoundError } from "../domain/errors";
import type { Product } from "../domain/types";

export async function list(filters: { search?: string; categoryId?: number }): Promise<Product[]> {
  return productsRepo.findAll(filters);
}

export async function featured(): Promise<Product[]> {
  return productsRepo.findFeatured(8);
}

export async function getById(id: number): Promise<Product> {
  const p = await productsRepo.findById(id);
  if (!p) throw new NotFoundError("Producto no encontrado");
  return p;
}
