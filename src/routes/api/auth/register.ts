import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/auth.controller";

export const Route = createFileRoute("/api/auth/register")({
  server: {
    handlers: {
      POST: ({ request }) => controller.register(request),
    },
  },
});
