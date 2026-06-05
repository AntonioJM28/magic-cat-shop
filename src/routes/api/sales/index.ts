import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/sales.controller";

export const Route = createFileRoute("/api/sales/")({
  server: {
    handlers: {
      GET: () => controller.list(),
      POST: () => controller.checkout(),
    },
  },
});
