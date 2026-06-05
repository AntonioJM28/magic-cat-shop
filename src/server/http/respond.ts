import { AppError, AuthError, ValidationError } from "../domain/errors";
import { ZodError } from "zod";

export function json(data: unknown, status = 200, headers?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...(headers ?? {}) },
  });
}

export function errorResponse(err: unknown): Response {
  if (err instanceof ZodError) {
    console.error("[zod error]", err.issues);
    return json(
      { error: "Datos inválidos", details: err.issues },
      400,
    );
  }
  if (err instanceof AppError) {
    const body: Record<string, unknown> = { error: err.message };
    if (err instanceof ValidationError && err.details) body.details = err.details;
    console.error("[app error]", err.message);
    return json(body, err.status);
  }
  
  // Para errores no controlados, loguear stack completo
  const isDev = typeof process !== "undefined" && process.env.NODE_ENV !== "production";
  console.error("[api error]", err);
  if (err instanceof Error) {
    console.error("[stack trace]", err.stack);
  }
  
  // En desarrollo, devolver detalles del error; en producción, genérico
  if (isDev && err instanceof Error) {
    return json({ error: err.message, type: err.constructor.name }, 500);
  }
  
  return json({ error: "Error interno del servidor" }, 500);
}

export async function handle(fn: () => Promise<Response> | Response): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    return errorResponse(err);
  }
}

export function requireAuthOrThrow(clientId: number | null): asserts clientId is number {
  if (clientId == null) throw new AuthError();
}
