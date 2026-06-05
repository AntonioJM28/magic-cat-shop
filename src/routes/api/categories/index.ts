import { createFileRoute } from "@tanstack/react-router";
import * as controller from "@/server/controllers/products.controller";

export const Route = createFileRoute("/api/categories/")({
  server: {
    handlers: {
      GET: () => controller.listCategories(),
    },
  },
});
