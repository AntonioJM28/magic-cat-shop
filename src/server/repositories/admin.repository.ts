import { query } from "../db/pool.server";
import type { AdminUser, AdminUserWithPassword } from "../domain/types";
import type { AnalyticsSort, DashboardData } from "../domain/admin-types";

const EFFECTIVE_SALE = `LOWER(BTRIM(v.estado)) NOT LIKE 'cancel%'
  AND LOWER(BTRIM(v.estado)) NOT LIKE 'anul%'`;

const number = (value: unknown): number => (value == null ? 0 : Number(value));
const text = (value: unknown): string => (value == null ? "" : String(value));
const optionalText = (value: unknown): string | null => (value == null ? null : String(value));

function mapAdminUser(row: Record<string, unknown>): AdminUser {
  return {
    id: number(row.id_encargado),
    nombre: text(row.nombre),
    email: text(row.email),
    rol: text(row.rol),
  };
}

export async function findActiveByEmailWithPassword(
  email: string,
): Promise<AdminUserWithPassword | null> {
  const result = await query(
    `SELECT id_encargado, nombre, email, rol, password_hash
     FROM encargados
     WHERE LOWER(email) = LOWER($1) AND activo = true
     LIMIT 1`,
    [email],
  );
  if (!result.rows.length) return null;
  const row = result.rows[0];
  return { ...mapAdminUser(row), passwordHash: text(row.password_hash) };
}

export async function findActiveById(id: number): Promise<AdminUser | null> {
  const result = await query(
    `SELECT id_encargado, nombre, email, rol
     FROM encargados
     WHERE id_encargado = $1 AND activo = true
     LIMIT 1`,
    [id],
  );
  return result.rows.length ? mapAdminUser(result.rows[0]) : null;
}

export async function updateLastAccess(id: number): Promise<void> {
  await query(`UPDATE encargados SET ultimo_acceso = NOW() WHERE id_encargado = $1`, [id]);
}

export async function getRevenue(
  start: Date,
  end: Date,
): Promise<{ revenue: number; sales: number }> {
  const result = await query(
    `SELECT COALESCE(SUM(v.total), 0) AS revenue, COUNT(*) AS sales
     FROM ventas v
     WHERE v.fecha >= $1 AND v.fecha < $2 AND ${EFFECTIVE_SALE}`,
    [start, end],
  );
  return {
    revenue: number(result.rows[0]?.revenue),
    sales: number(result.rows[0]?.sales),
  };
}

export async function countActiveProducts(): Promise<number> {
  const result = await query(`SELECT COUNT(*) AS count FROM productos WHERE activo = true`);
  return number(result.rows[0]?.count);
}

export async function countCriticalProducts(): Promise<number> {
  const result = await query(
    `SELECT COUNT(*) AS count
     FROM productos
     WHERE activo = true AND stock <= stock_minimo`,
  );
  return number(result.rows[0]?.count);
}

export async function getLatestSales(): Promise<DashboardData["latestSales"]> {
  const result = await query(
    `SELECT v.id_venta, c.nombre AS cliente_nombre, v.fecha, v.total, v.estado,
            COALESCE((
              SELECT STRING_AGG(DISTINCT COALESCE(p.estado, 'Estado no definido'), ', ')
              FROM pagos p
              WHERE p.id_venta = v.id_venta
            ), 'Sin pago registrado') AS estado_pago
     FROM ventas v
     JOIN clientes c ON c.id_cliente = v.id_cliente
     ORDER BY v.fecha DESC NULLS LAST, v.id_venta DESC
     LIMIT 5`,
  );
  return result.rows.map((row) => ({
    id: number(row.id_venta),
    clientName: text(row.cliente_nombre),
    date: text(row.fecha),
    total: number(row.total),
    saleStatus: text(row.estado),
    paymentStatus: text(row.estado_pago),
  }));
}

export async function getBestSellingProducts(
  start: Date,
  end: Date,
  limit: number,
): Promise<DashboardData["topProducts"]> {
  const result = await query(
    `SELECT p.id_producto, p.nombre, c.nombre AS categoria_nombre, p.imagen_url,
            SUM(d.cantidad) AS unidades, SUM(d.subtotal) AS ingresos
     FROM detalle_venta d
     JOIN ventas v ON v.id_venta = d.id_venta
     JOIN productos p ON p.id_producto = d.id_producto
     LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
     WHERE v.fecha >= $1 AND v.fecha < $2 AND ${EFFECTIVE_SALE}
     GROUP BY p.id_producto, p.nombre, c.nombre, p.imagen_url
     ORDER BY unidades DESC, ingresos DESC, p.id_producto
     LIMIT $3`,
    [start, end, limit],
  );
  return result.rows.map((row) => ({
    id: number(row.id_producto),
    name: text(row.nombre),
    category: text(row.categoria_nombre) || "Sin categoría",
    imageUrl: optionalText(row.imagen_url),
    units: number(row.unidades),
    revenue: number(row.ingresos),
  }));
}

export async function getInventoryAlerts(limit: number): Promise<DashboardData["inventoryAlerts"]> {
  const result = await query(
    `SELECT p.id_producto, p.nombre, p.imagen_url, p.stock, p.stock_minimo
     FROM productos p
     WHERE p.activo = true AND p.stock <= p.stock_minimo
     ORDER BY p.stock ASC, p.stock_minimo DESC, p.id_producto
     LIMIT $1`,
    [limit],
  );
  return result.rows.map((row) => {
    const stock = number(row.stock);
    const minimumStock = number(row.stock_minimo);
    return {
      id: number(row.id_producto),
      name: text(row.nombre),
      imageUrl: optionalText(row.imagen_url),
      stock,
      minimumStock,
      criticality:
        stock <= 0 || (minimumStock > 0 && stock <= Math.floor(minimumStock / 2))
          ? "urgent"
          : "low",
    };
  });
}

export async function getTrendBuckets(
  start: Date,
  end: Date,
  previousStart: Date,
  bucket: "day" | "month",
): Promise<Array<{ date: string; revenue: number; sales: number; previous: boolean }>> {
  const result = await query(
    `SELECT TO_CHAR(date_trunc($4, v.fecha), 'YYYY-MM-DD') AS date_bucket,
            (v.fecha < $1) AS previous,
            COALESCE(SUM(v.total), 0) AS revenue,
            COUNT(*) AS sales
     FROM ventas v
     WHERE v.fecha >= $3 AND v.fecha < $2 AND ${EFFECTIVE_SALE}
     GROUP BY date_bucket, previous
     ORDER BY date_bucket`,
    [start, end, previousStart, bucket],
  );
  return result.rows.map((row) => ({
    date: text(row.date_bucket),
    revenue: number(row.revenue),
    sales: number(row.sales),
    previous: row.previous === true || row.previous === "t",
  }));
}

export async function getCategoryPerformance(
  start: Date,
  end: Date,
): Promise<Array<{ id: number | null; name: string; units: number; revenue: number }>> {
  const result = await query(
    `SELECT c.id_categoria, COALESCE(c.nombre, 'Sin categoría') AS nombre,
            SUM(d.cantidad) AS unidades, SUM(d.subtotal) AS ingresos
     FROM detalle_venta d
     JOIN ventas v ON v.id_venta = d.id_venta
     JOIN productos p ON p.id_producto = d.id_producto
     LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
     WHERE v.fecha >= $1 AND v.fecha < $2 AND ${EFFECTIVE_SALE}
     GROUP BY c.id_categoria, c.nombre
     ORDER BY unidades DESC, ingresos DESC`,
    [start, end],
  );
  return result.rows.map((row) => ({
    id: row.id_categoria == null ? null : number(row.id_categoria),
    name: text(row.nombre),
    units: number(row.unidades),
    revenue: number(row.ingresos),
  }));
}

export async function getProductPerformance(
  start: Date,
  end: Date,
  limit: number,
  sort: AnalyticsSort,
): Promise<DashboardData["topProducts"]> {
  const sortColumn = sort === "revenue" ? "ingresos" : "unidades";
  const result = await query(
    `SELECT p.id_producto, p.nombre, c.nombre AS categoria_nombre, p.imagen_url,
            SUM(d.cantidad) AS unidades, SUM(d.subtotal) AS ingresos
     FROM detalle_venta d
     JOIN ventas v ON v.id_venta = d.id_venta
     JOIN productos p ON p.id_producto = d.id_producto
     LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
     WHERE v.fecha >= $1 AND v.fecha < $2 AND ${EFFECTIVE_SALE}
     GROUP BY p.id_producto, p.nombre, c.nombre, p.imagen_url
     ORDER BY ${sortColumn} DESC, p.id_producto
     LIMIT $3`,
    [start, end, limit],
  );
  return result.rows.map((row) => ({
    id: number(row.id_producto),
    name: text(row.nombre),
    category: text(row.categoria_nombre) || "Sin categoría",
    imageUrl: optionalText(row.imagen_url),
    units: number(row.unidades),
    revenue: number(row.ingresos),
  }));
}

export async function getInventorySales(
  start: Date,
  end: Date,
): Promise<
  Array<{
    id: number;
    name: string;
    category: string;
    stock: number;
    units: number;
    minimumStock: number;
  }>
> {
  const result = await query(
    `SELECT p.id_producto, p.nombre, COALESCE(c.nombre, 'Sin categoría') AS categoria_nombre,
            p.stock, p.stock_minimo, COALESCE(s.unidades, 0) AS unidades
     FROM productos p
     LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
     LEFT JOIN (
       SELECT d.id_producto, SUM(d.cantidad) AS unidades
       FROM detalle_venta d
       JOIN ventas v ON v.id_venta = d.id_venta
       WHERE v.fecha >= $1 AND v.fecha < $2 AND ${EFFECTIVE_SALE}
       GROUP BY d.id_producto
     ) s ON s.id_producto = p.id_producto
     WHERE p.activo = true
     ORDER BY p.stock ASC, unidades DESC, p.id_producto`,
    [start, end],
  );
  return result.rows.map((row) => ({
    id: number(row.id_producto),
    name: text(row.nombre),
    category: text(row.categoria_nombre),
    stock: number(row.stock),
    units: number(row.unidades),
    minimumStock: number(row.stock_minimo),
  }));
}
