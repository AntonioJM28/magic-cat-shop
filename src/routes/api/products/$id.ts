import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/products.controller";

export const Route = createFileRoute("/api/products/$id")({
  server: {
    handlers: {
      GET: ({ params }) => controller.byId(params.id),
    },
  },
});
