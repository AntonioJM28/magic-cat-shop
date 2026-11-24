import { useSession } from "@tanstack/react-start/server";
import type { SessionData } from "../domain/types";

const password = process.env.SESSION_SECRET ?? "magic-cat-gift-fallback-secret-please-set-SESSION_SECRET-32+chars";

// En desarrollo local (http://localhost), secure debe ser false para que las cookies se guarden
const isDev = typeof process !== "undefined" && process.env.NODE_ENV !== "production";

export const sessionConfig = {
  password,
  name: "mcg_session",
  maxAge: 60 * 60 * 24 * 30, // 30 days
  cookie: {
    httpOnly: true,
    sameSite: isDev ? ("lax" as const) : ("none" as const),
    secure: !isDev, // false en desarrollo (http://localhost), true en producción (https)
    path: "/",
  },
};

export async function getSessionManager() {
  return useSession<SessionData>(sessionConfig);
}

export async function getCurrentClientId(): Promise<number | null> {
  const session = await getSessionManager();
  return session.data.clientId ?? null;
}

export async function getCurrentAdminId(): Promise<number | null> {
  const session = await getSessionManager();
  if (session.data.clientId != null) return null;
  return session.data.encargadoId ?? null;
}
