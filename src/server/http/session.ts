import { useSession } from "@tanstack/react-start/server";
import type { SessionData } from "../domain/types";

const password = process.env.SESSION_SECRET ?? "magic-cat-gift-fallback-secret-please-set-SESSION_SECRET-32+chars";

export const sessionConfig = {
  password,
  name: "mcg_session",
  maxAge: 60 * 60 * 24 * 30, // 30 days
  cookie: {
    httpOnly: true,
    sameSite: "none" as const,
    secure: true,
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
