import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/admin.controller";

export const Route = createFileRoute("/api/admin/analytics")({
  server: {
    handlers: {
      GET: ({ request }) => controller.analytics(request),
    },
  },
});
