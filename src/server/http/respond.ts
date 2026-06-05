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
    return json(
      { error: "Datos inválidos", details: err.issues },
      400,
    );
  }
  if (err instanceof AppError) {
    const body: Record<string, unknown> = { error: err.message };
    if (err instanceof ValidationError && err.details) body.details = err.details;
    return json(body, err.status);
  }
  console.error("[api error]", err);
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
