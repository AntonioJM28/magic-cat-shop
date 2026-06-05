import { z } from "zod";
import * as cartService from "../services/cart.service";
import { handle, json } from "../http/respond";
import { requireSessionClientId } from "./auth.controller";

const addSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().positive().max(99),
});

const updateSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(0).max(99),
});

export async function get(): Promise<Response> {
  return handle(async () => {
    const clientId = await requireSessionClientId();
    return json(await cartService.getView(clientId));
  });
}

export async function add(req: Request): Promise<Response> {
  return handle(async () => {
    const clientId = await requireSessionClientId();
    const body = addSchema.parse(await req.json());
    return json(await cartService.addItem(clientId, body.productId, body.quantity));
  });
}

export async function update(req: Request): Promise<Response> {
  return handle(async () => {
    const clientId = await requireSessionClientId();
    const body = updateSchema.parse(await req.json());
    return json(await cartService.updateItem(clientId, body.productId, body.quantity));
  });
}

export async function remove(idParam: string): Promise<Response> {
  return handle(async () => {
    const clientId = await requireSessionClientId();
    const id = z.coerce.number().int().positive().parse(idParam);
    return json(await cartService.removeItem(clientId, id));
  });
}
