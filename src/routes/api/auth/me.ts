import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/auth.controller";

export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: () => controller.me(),
    },
  },
});
