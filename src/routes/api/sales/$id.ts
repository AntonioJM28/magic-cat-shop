import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/sales.controller";

export const Route = createFileRoute("/api/sales/$id")({
  server: {
    handlers: {
      GET: ({ params }) => controller.getById(params.id),
    },
  },
});
