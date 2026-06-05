import * as cartRepo from "../repositories/cart.repository";
import * as productsRepo from "../repositories/products.repository";
import { NotFoundError, ValidationError } from "../domain/errors";
import type { CartView } from "../domain/types";

export async function getView(clientId: number): Promise<CartView> {
  const cart = await cartRepo.findByClient(clientId);
  if (!cart) return { cart: null, items: [], total: 0 };
  const items = await cartRepo.getItems(cart.id);
  const total = items.reduce((acc, i) => acc + (i.subtotal ?? 0), 0);
  return { cart, items, total };
}

export async function addItem(clientId: number, productId: number, quantity: number): Promise<CartView> {
  if (quantity <= 0) throw new ValidationError("La cantidad debe ser mayor a 0");
  const product = await productsRepo.findById(productId);
  if (!product) throw new NotFoundError("Producto no encontrado");
  const cart = await cartRepo.findOrCreateForClient(clientId);
  await cartRepo.addItem(cart.id, productId, quantity);
  return getView(clientId);
}

export async function updateItem(clientId: number, productId: number, quantity: number): Promise<CartView> {
  const cart = await cartRepo.findByClient(clientId);
  if (!cart) throw new NotFoundError("Carrito no encontrado");
  await cartRepo.updateItem(cart.id, productId, quantity);
  return getView(clientId);
}

export async function removeItem(clientId: number, detailId: number): Promise<CartView> {
  const cart = await cartRepo.findByClient(clientId);
  if (!cart) throw new NotFoundError("Carrito no encontrado");
  await cartRepo.removeItem(cart.id, detailId);
  return getView(clientId);
}
