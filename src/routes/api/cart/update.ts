import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/cart.controller";

export const Route = createFileRoute("/api/cart/update")({
  server: {
    handlers: {
      PUT: ({ request }) => controller.update(request),
    },
  },
});
