import { withTransaction } from "../db/pool.server";
import * as cartRepo from "../repositories/cart.repository";
import * as salesRepo from "../repositories/sales.repository";
import { NotFoundError, OutOfStockError, ValidationError } from "../domain/errors";
import type { Sale, SaleView } from "../domain/types";

export async function checkout(clientId: number): Promise<Sale> {
  const cart = await cartRepo.findByClient(clientId);
  if (!cart) throw new NotFoundError("Carrito vacío");

  return withTransaction(async (client) => {
    const items = await cartRepo.getItemsForUpdateTx(client, cart.id);
    if (items.length === 0) throw new ValidationError("El carrito está vacío");

    for (const it of items) {
      if (it.stock < it.quantity) {
        throw new OutOfStockError(`Stock insuficiente para "${it.name}"`);
      }
    }

    const total = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const sale = await salesRepo.createSaleTx(client, { clientId, total, estado: "confirmada" });

    for (const it of items) {
      await salesRepo.insertDetailTx(client, {
        saleId: sale.id,
        productId: it.productId,
        cantidad: it.quantity,
        precioUnitario: it.price,
      });
      await salesRepo.decrementStockTx(client, it.productId, it.quantity);
    }

    await cartRepo.clearCartTx(client, cart.id);
    return sale;
  });
}

export async function listForClient(clientId: number): Promise<Sale[]> {
  return salesRepo.findByClient(clientId);
}

export async function getSaleView(saleId: number, clientId: number): Promise<SaleView> {
  const sale = await salesRepo.findByIdForClient(saleId, clientId);
  if (!sale) throw new NotFoundError("Venta no encontrada");
  const details = await salesRepo.findDetailsBySale(saleId);
  return { sale, details };
}
