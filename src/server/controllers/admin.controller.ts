import { z } from "zod";
import { handle, json } from "../http/respond";
import * as adminService from "../services/admin.service";
import { isAnalyticsPeriod, isAnalyticsSort } from "../services/admin.service";
import { ValidationError } from "../domain/errors";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(200),
});

export async function login(request: Request): Promise<Response> {
  return handle(async () => {
    const body = credentialsSchema.parse(await request.json());
    const user = await adminService.login(body.email, body.password);
    return json({ user });
  });
}

export async function me(): Promise<Response> {
  return handle(async () => json({ user: await adminService.currentAdmin() }));
}

export async function logout(): Promise<Response> {
  return handle(async () => {
    await adminService.logout();
    return json({ ok: true });
  });
}

export async function dashboard(): Promise<Response> {
  return handle(async () => {
    await adminService.requireAdmin();
    return json({ data: await adminService.getDashboard() });
  });
}

const limitSchema = z.union([z.literal(5), z.literal(10), z.literal(20)]);

export async function analytics(request: Request): Promise<Response> {
  return handle(async () => {
    await adminService.requireAdmin();
    const params = new URL(request.url).searchParams;
    const rawPeriod = params.get("period") ?? "30d";
    const rawSort = params.get("sort") ?? "units";
    const rawLimit = params.get("limit") ?? "5";
    if (!isAnalyticsPeriod(rawPeriod)) throw new ValidationError("Período no válido");
    if (!isAnalyticsSort(rawSort)) throw new ValidationError("Ordenamiento no válido");
    const limit = limitSchema.parse(Number(rawLimit));

    return json({
      data: await adminService.getAnalytics({
        period: rawPeriod,
        start: params.get("start") ?? undefined,
        end: params.get("end") ?? undefined,
        limit,
        sort: rawSort,
      }),
    });
  });
}
