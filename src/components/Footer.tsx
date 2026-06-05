export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/40 mt-16">
      <div className="mx-auto max-w-6xl px-4 py-8 text-center text-sm text-muted-foreground">
        <p className="font-display text-base text-foreground">
          ✨ Magic Cat Gift ✨
        </p>
        <p className="mt-1">Regalos mágicos para los más pequeños del hogar</p>
        <p className="mt-3 text-xs">© {new Date().getFullYear()} Magic Cat Gift</p>
      </div>
    </footer>
  );
}
