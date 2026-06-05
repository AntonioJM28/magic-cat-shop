import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { authApi } from "@/lib/api/auth.api";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    try {
      const data = await authApi.me();
      if (!data.user) {
        throw redirect({ to: "/login", search: { redirect: location.pathname } as never });
      }
    } catch (err) {
      if (err && typeof err === "object" && "isRedirect" in err) throw err;
      throw redirect({ to: "/login", search: { redirect: location.pathname } as never });
    }
  },
  component: () => <Outlet />,
});
