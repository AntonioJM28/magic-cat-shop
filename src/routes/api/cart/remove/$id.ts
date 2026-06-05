import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/cart.controller";

export const Route = createFileRoute("/api/cart/remove/$id")({
  server: {
    handlers: {
      DELETE: ({ params }) => controller.remove(params.id),
    },
  },
});
