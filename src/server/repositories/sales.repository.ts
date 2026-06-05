import type { Client as PoolClient } from "pg";
import { query } from "../db/pool.server";
import type { Sale, SaleDetail } from "../domain/types";
import { mapSale, mapSaleDetail } from "./mappers";

export async function createSaleTx(
  client: PoolClient,
  input: { clientId: number; total: number; estado?: string },
): Promise<Sale> {
  const res = await client.query(
    `INSERT INTO ventas (fecha, total, estado, id_cliente)
     VALUES (NOW(), $1, $2, $3)
     RETURNING id_venta, fecha, total, estado, id_cliente`,
    [input.total, input.estado ?? "confirmada", input.clientId],
  );
  return mapSale(res.rows[0]);
}

export async function insertDetailTx(
  client: PoolClient,
  input: {
    saleId: number;
    productId: number;
    cantidad: number;
    precioUnitario: number;
  },
): Promise<void> {
  const subtotal = input.cantidad * input.precioUnitario;
  await client.query(
    `INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario, subtotal)
     VALUES ($1, $2, $3, $4, $5)`,
    [input.saleId, input.productId, input.cantidad, input.precioUnitario, subtotal],
  );
}

export async function decrementStockTx(
  client: PoolClient,
  productId: number,
  qty: number,
): Promise<void> {
  await client.query(
    `UPDATE productos SET stock = stock - $2 WHERE id_producto = $1`,
    [productId, qty],
  );
}

export async function findByClient(clientId: number): Promise<Sale[]> {
  const res = await query(
    `SELECT id_venta, fecha, total, estado, id_cliente
     FROM ventas WHERE id_cliente = $1 ORDER BY fecha DESC NULLS LAST, id_venta DESC`,
    [clientId],
  );
  return res.rows.map(mapSale);
}

export async function findByIdForClient(
  saleId: number,
  clientId: number,
): Promise<Sale | null> {
  const res = await query(
    `SELECT id_venta, fecha, total, estado, id_cliente
     FROM ventas WHERE id_venta = $1 AND id_cliente = $2 LIMIT 1`,
    [saleId, clientId],
  );
  return res.rows.length ? mapSale(res.rows[0]) : null;
}

export async function findDetailsBySale(saleId: number): Promise<SaleDetail[]> {
  const res = await query(
    `SELECT d.id_detalle, d.id_venta, d.id_producto, d.cantidad,
            d.precio_unitario, d.subtotal,
            p.nombre AS producto_nombre, p.imagen_url
     FROM detalle_venta d
     JOIN productos p ON p.id_producto = d.id_producto
     WHERE d.id_venta = $1
     ORDER BY d.id_detalle ASC`,
    [saleId],
  );
  return res.rows.map(mapSaleDetail);
}
