import type { Client as PoolClient } from "pg";
import { query } from "../db/pool.server";
import type { Cart, CartItem } from "../domain/types";
import { mapCart, mapCartItem } from "./mappers";

type Q = (text: string, params?: ReadonlyArray<unknown>) => Promise<{ rows: Record<string, unknown>[] }>;

const runner = (client?: PoolClient): Q =>
  client
    ? ((text, params) => client.query(text, params as unknown[] | undefined) as unknown as Promise<{ rows: Record<string, unknown>[] }>)
    : ((text, params) => query(text, params) as unknown as Promise<{ rows: Record<string, unknown>[] }>);

export async function findByClient(clientId: number): Promise<Cart | null> {
  const res = await query(
    `SELECT id_carrito, id_cliente, fecha_creacion FROM carrito
     WHERE id_cliente = $1 ORDER BY fecha_creacion DESC NULLS LAST, id_carrito DESC LIMIT 1`,
    [clientId],
  );
  return res.rows.length ? mapCart(res.rows[0]) : null;
}

export async function createForClient(clientId: number): Promise<Cart> {
  const res = await query(
    `INSERT INTO carrito (id_cliente, fecha_creacion) VALUES ($1, NOW())
     RETURNING id_carrito, id_cliente, fecha_creacion`,
    [clientId],
  );
  return mapCart(res.rows[0]);
}

export async function findOrCreateForClient(clientId: number): Promise<Cart> {
  const existing = await findByClient(clientId);
  if (existing) return existing;
  return createForClient(clientId);
}

export async function getItems(cartId: number): Promise<CartItem[]> {
  const res = await query(
    `SELECT d.id_detalle, d.id_carrito, d.id_producto, d.cantidad,
            p.nombre AS producto_nombre, p.precio AS producto_precio,
            p.stock AS producto_stock, p.imagen_url AS producto_imagen_url
     FROM detalle_carrito d
     JOIN productos p ON p.id_producto = d.id_producto
     WHERE d.id_carrito = $1
     ORDER BY d.id_detalle ASC`,
    [cartId],
  );
  return res.rows.map(mapCartItem);
}

export async function findItem(
  cartId: number,
  productId: number,
): Promise<CartItem | null> {
  const res = await query(
    `SELECT id_detalle, id_carrito, id_producto, cantidad
     FROM detalle_carrito WHERE id_carrito = $1 AND id_producto = $2 LIMIT 1`,
    [cartId, productId],
  );
  return res.rows.length ? mapCartItem(res.rows[0]) : null;
}

export async function addItem(
  cartId: number,
  productId: number,
  quantity: number,
): Promise<void> {
  const existing = await findItem(cartId, productId);
  if (existing) {
    await query(
      `UPDATE detalle_carrito SET cantidad = cantidad + $3 WHERE id_carrito = $1 AND id_producto = $2`,
      [cartId, productId, quantity],
    );
  } else {
    await query(
      `INSERT INTO detalle_carrito (id_carrito, id_producto, cantidad) VALUES ($1, $2, $3)`,
      [cartId, productId, quantity],
    );
  }
}

export async function updateItem(
  cartId: number,
  productId: number,
  quantity: number,
): Promise<void> {
  if (quantity <= 0) {
    await removeItemByProduct(cartId, productId);
    return;
  }
  await query(
    `UPDATE detalle_carrito SET cantidad = $3 WHERE id_carrito = $1 AND id_producto = $2`,
    [cartId, productId, quantity],
  );
}

export async function removeItem(cartId: number, detailId: number): Promise<void> {
  await query(
    `DELETE FROM detalle_carrito WHERE id_carrito = $1 AND id_detalle = $2`,
    [cartId, detailId],
  );
}

export async function removeItemByProduct(
  cartId: number,
  productId: number,
): Promise<void> {
  await query(
    `DELETE FROM detalle_carrito WHERE id_carrito = $1 AND id_producto = $2`,
    [cartId, productId],
  );
}

export async function clearCartTx(client: PoolClient, cartId: number): Promise<void> {
  const r = runner(client);
  await r(`DELETE FROM detalle_carrito WHERE id_carrito = $1`, [cartId]);
}

export async function getItemsForUpdateTx(
  client: PoolClient,
  cartId: number,
): Promise<Array<{ productId: number; quantity: number; price: number; stock: number; name: string; imageUrl: string | null }>> {
  const res = await client.query(
    `SELECT d.id_producto, d.cantidad, p.precio, p.stock, p.nombre, p.imagen_url
     FROM detalle_carrito d
     JOIN productos p ON p.id_producto = d.id_producto
     WHERE d.id_carrito = $1
     FOR UPDATE OF p`,
    [cartId],
  );
  return res.rows.map((r: Record<string, unknown>) => ({
    productId: Number(r.id_producto),
    quantity: Number(r.cantidad),
    price: Number(r.precio),
    stock: Number(r.stock),
    name: String(r.nombre),
    imageUrl: r.imagen_url == null ? null : String(r.imagen_url),
  }));
}
