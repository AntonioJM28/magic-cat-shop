import { z } from "zod";
import * as salesService from "../services/sales.service";
import { handle, json } from "../http/respond";
import { requireSessionClientId } from "./auth.controller";

export async function checkout(): Promise<Response> {
  return handle(async () => {
    const clientId = await requireSessionClientId();
    const sale = await salesService.checkout(clientId);
    return json({ sale }, 201);
  });
}

export async function list(): Promise<Response> {
  return handle(async () => {
    const clientId = await requireSessionClientId();
    const items = await salesService.listForClient(clientId);
    return json({ items });
  });
}

export async function getById(idParam: string): Promise<Response> {
  return handle(async () => {
    const clientId = await requireSessionClientId();
    const id = z.coerce.number().int().positive().parse(idParam);
    return json(await salesService.getSaleView(id, clientId));
  });
}
