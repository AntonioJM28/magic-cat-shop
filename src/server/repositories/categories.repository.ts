import { query } from "../db/pool.server";
import type { Category } from "../domain/types";
import { mapCategory } from "./mappers";

export async function findAll(): Promise<Category[]> {
  const res = await query(
    `SELECT id_categoria, nombre, descripcion, activo FROM categorias WHERE activo = true ORDER BY nombre ASC`,
  );
  return res.rows.map(mapCategory);
}
