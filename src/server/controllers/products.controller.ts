import { z } from "zod";
import * as productsService from "../services/products.service";
import * as categoriesRepo from "../repositories/categories.repository";
import { handle, json } from "../http/respond";

export async function list(req: Request): Promise<Response> {
  return handle(async () => {
    const url = new URL(req.url);
    const search = url.searchParams.get("search") ?? undefined;
    const categoryRaw = url.searchParams.get("category");
    const categoryId = categoryRaw ? Number(categoryRaw) : undefined;
    const items = await productsService.list({
      search: search ?? undefined,
      categoryId: Number.isFinite(categoryId) ? categoryId : undefined,
    });
    return json({ items });
  });
}

export async function featured(): Promise<Response> {
  return handle(async () => {
    const items = await productsService.featured();
    return json({ items });
  });
}

const idSchema = z.coerce.number().int().positive();

export async function byId(idParam: string): Promise<Response> {
  return handle(async () => {
    const id = idSchema.parse(idParam);
    const item = await productsService.getById(id);
    return json({ item });
  });
}

export async function listCategories(): Promise<Response> {
  return handle(async () => {
    const items = await categoriesRepo.findAll();
    return json({ items });
  });
}
