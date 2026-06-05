import { z } from "zod";
import * as authService from "../services/auth.service";
import { getSessionManager, getCurrentClientId } from "../http/session";
import { handle, json, requireAuthOrThrow } from "../http/respond";

const registerSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(6).max(200),
  telefono: z.string().trim().max(50).optional().nullable(),
  direccion: z.string().trim().max(500).optional().nullable(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(200),
});

export async function register(req: Request): Promise<Response> {
  return handle(async () => {
    const body = registerSchema.parse(await req.json());
    const client = await authService.register(body);
    const session = await getSessionManager();
    await session.update({ clientId: client.id });
    return json({ user: client }, 201);
  });
}

export async function login(req: Request): Promise<Response> {
  return handle(async () => {
    const body = loginSchema.parse(await req.json());
    const client = await authService.login(body.email, body.password);
    const session = await getSessionManager();
    await session.update({ clientId: client.id });
    return json({ user: client });
  });
}

export async function logout(): Promise<Response> {
  return handle(async () => {
    const session = await getSessionManager();
    await session.clear();
    return json({ ok: true });
  });
}

export async function me(): Promise<Response> {
  return handle(async () => {
    const clientId = await getCurrentClientId();
    if (clientId == null) return json({ user: null });
    const user = await authService.me(clientId);
    return json({ user });
  });
}

export async function requireSessionClientId(): Promise<number> {
  const id = await getCurrentClientId();
  requireAuthOrThrow(id);
  return id;
}
