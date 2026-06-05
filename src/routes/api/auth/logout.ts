import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/auth.controller";

export const Route = createFileRoute("/api/auth/logout")({
  server: {
    handlers: {
      POST: () => controller.logout(),
    },
  },
});
