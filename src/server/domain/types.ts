export interface Category {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
}

export interface Product {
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

export interface Client {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  direccion: string | null;
  fechaRegistro: string;
}

export interface ClientWithPassword extends Client {
  passwordHash: string;
}

export interface AdminUser {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

export interface AdminUserWithPassword extends AdminUser {
  passwordHash: string;
}

export interface Cart {
  id: number;
  clientId: number;
  createdAt: string;
}

export interface CartItem {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  product?: Product;
  subtotal?: number;
}

export interface CartView {
  cart: Cart | null;
  items: CartItem[];
  total: number;
}

export interface Sale {
  id: number;
  fecha: string;
  total: number;
  estado: string;
  clientId: number;
}

export interface SaleDetail {
  id: number;
  saleId: number;
  productId: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  productName?: string;
  imageUrl?: string | null;
}

export interface SaleView {
  sale: Sale;
  details: SaleDetail[];
}

export interface SessionData {
  clientId?: number;
  encargadoId?: number;
}
