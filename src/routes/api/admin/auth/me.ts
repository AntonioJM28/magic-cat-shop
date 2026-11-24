import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/admin.controller";

export const Route = createFileRoute("/api/admin/auth/me")({
  server: {
    handlers: {
      GET: () => controller.me(),
    },
  },
});
