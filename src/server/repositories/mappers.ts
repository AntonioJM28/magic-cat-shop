import type {
  Cart,
  CartItem,
  Category,
  Client,
  ClientWithPassword,
  Product,
  Sale,
  SaleDetail,
} from "../domain/types";

type Row = Record<string, unknown>;

const num = (v: unknown): number => (v == null ? 0 : typeof v === "number" ? v : Number(v));
const str = (v: unknown): string => (v == null ? "" : String(v));
const optStr = (v: unknown): string | null => (v == null ? null : String(v));
const bool = (v: unknown): boolean => v === true || v === "t" || v === "true" || v === 1;
const iso = (v: unknown): string => {
  if (v instanceof Date) return v.toISOString();
  return v == null ? "" : String(v);
};

export const mapCategory = (r: Row): Category => ({
  id: num(r.id_categoria),
  nombre: str(r.nombre),
  descripcion: optStr(r.descripcion),
  activo: bool(r.activo),
});

export const mapProduct = (r: Row): Product => ({
  id: num(r.id_producto),
  nombre: str(r.nombre),
  descripcion: optStr(r.descripcion),
  precio: num(r.precio),
  stock: num(r.stock),
  imageUrl: optStr(r.imagen_url),
  activo: bool(r.activo),
  createdAt: iso(r.fecha_creacion),
  categoryId: r.id_categoria == null ? null : num(r.id_categoria),
  categoryName: r.categoria_nombre == null ? null : str(r.categoria_nombre),
});

export const mapClient = (r: Row): Client => ({
  id: num(r.id_cliente),
  nombre: str(r.nombre),
  email: str(r.email),
  telefono: optStr(r.telefono),
  direccion: optStr(r.direccion),
  fechaRegistro: iso(r.fecha_registro),
});

export const mapClientWithPassword = (r: Row): ClientWithPassword => ({
  ...mapClient(r),
  passwordHash: str(r.password_hash),
});

export const mapCart = (r: Row): Cart => ({
  id: num(r.id_carrito),
  clientId: num(r.id_cliente),
  createdAt: iso(r.fecha_creacion),
});

export const mapCartItem = (r: Row): CartItem => {
  const item: CartItem = {
    id: num(r.id_detalle),
    cartId: num(r.id_carrito),
    productId: num(r.id_producto),
    quantity: num(r.cantidad),
  };
  if (r.id_producto != null && r.producto_nombre != null) {
    const product: Product = {
      id: num(r.id_producto),
      nombre: str(r.producto_nombre),
      descripcion: null,
      precio: num(r.producto_precio),
      stock: num(r.producto_stock),
      imageUrl: optStr(r.producto_imagen_url),
      activo: true,
      createdAt: "",
      categoryId: null,
    };
    item.product = product;
    item.subtotal = product.precio * item.quantity;
  }
  return item;
};

export const mapSale = (r: Row): Sale => ({
  id: num(r.id_venta),
  fecha: iso(r.fecha),
  total: num(r.total),
  estado: str(r.estado),
  clientId: num(r.id_cliente),
});

export const mapSaleDetail = (r: Row): SaleDetail => ({
  id: num(r.id_detalle),
  saleId: num(r.id_venta),
  productId: num(r.id_producto),
  cantidad: num(r.cantidad),
  precioUnitario: num(r.precio_unitario),
  subtotal: num(r.subtotal),
  productName: r.producto_nombre == null ? undefined : str(r.producto_nombre),
  imageUrl: r.imagen_url == null ? undefined : str(r.imagen_url),
});
