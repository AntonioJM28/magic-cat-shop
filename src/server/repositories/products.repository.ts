import { query } from "../db/pool.server";
import type { Product } from "../domain/types";
import { mapProduct } from "./mappers";

const BASE_SELECT = `
  SELECT p.id_producto, p.nombre, p.descripcion, p.precio, p.stock,
         p.imagen_url, p.activo, p.fecha_creacion, p.id_categoria,
         c.nombre AS categoria_nombre
  FROM productos p
  LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
`;

export async function findAll(filters: {
  search?: string;
  categoryId?: number;
}): Promise<Product[]> {
  const where: string[] = ["p.activo = true"];
  const params: unknown[] = [];

  if (filters.search && filters.search.trim()) {
    params.push(`%${filters.search.trim().toLowerCase()}%`);
    where.push(`LOWER(p.nombre) LIKE $${params.length}`);
  }
  if (filters.categoryId) {
    params.push(filters.categoryId);
    where.push(`p.id_categoria = $${params.length}`);
  }

  const sql = `${BASE_SELECT} WHERE ${where.join(" AND ")} ORDER BY p.fecha_creacion DESC NULLS LAST, p.id_producto DESC`;
  const res = await query(sql, params);
  return res.rows.map(mapProduct);
}

export async function findFeatured(limit = 8): Promise<Product[]> {
  const sql = `${BASE_SELECT} WHERE p.activo = true AND p.stock > 0 ORDER BY p.fecha_creacion DESC NULLS LAST, p.id_producto DESC LIMIT $1`;
  const res = await query(sql, [limit]);
  return res.rows.map(mapProduct);
}

export async function findById(id: number): Promise<Product | null> {
  const sql = `${BASE_SELECT} WHERE p.id_producto = $1`;
  const res = await query(sql, [id]);
  return res.rows.length ? mapProduct(res.rows[0]) : null;
}
