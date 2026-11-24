import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/admin.controller";

export const Route = createFileRoute("/api/admin/dashboard")({
  server: {
    handlers: {
      GET: () => controller.dashboard(),
    },
  },
});
