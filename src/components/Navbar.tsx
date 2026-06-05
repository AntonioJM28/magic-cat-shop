import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { authApi } from "@/lib/api/auth.api";
import { cartApi } from "@/lib/api/cart.api";

export function Navbar() {
  const qc = useQueryClient();
  const { data: meData } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authApi.me(),
    staleTime: 30_000,
  });
  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: () => cartApi.get(),
    enabled: !!meData?.user,
    staleTime: 10_000,
  });
  const logout = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      qc.setQueryData(["auth", "me"], { user: null });
      qc.removeQueries({ queryKey: ["cart"] });
    },
  });

  const itemCount = cart?.items?.reduce((acc, i) => acc + i.quantity, 0) ?? 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-background/85 backdrop-blur border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm text-lg">🐱</span>
          <span className="font-display text-xl font-bold tracking-tight">
            Magic Cat Gift
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <NavLink to="/">Inicio</NavLink>
          <NavLink to="/catalogo">Catálogo</NavLink>
          {meData?.user && <NavLink to="/configuracion">Configuración</NavLink>}
        </nav>
        <div className="flex items-center gap-2">
          {meData?.user ? (
            <>
              <Link
                to="/carrito"
                className="relative rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80 transition"
              >
                🛍️ Carrito
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {itemCount}
                  </span>
                )}
              </Link>
              <button
                onClick={() => logout.mutate()}
                className="hidden sm:inline-flex text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition"
              >
                Iniciar sesión
              </Link>
              <Link
                to="/registro"
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition"
              >
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded-full px-3 py-1.5 hover:bg-muted transition"
      activeProps={{ className: "bg-secondary text-secondary-foreground" }}
      activeOptions={{ exact: to === "/" }}
    >
      {children}
    </Link>
  );
}
