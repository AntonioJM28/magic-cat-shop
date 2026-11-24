import type { ReactNode } from "react";

export function AdminPanel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AdminProductImage({
  src,
  name,
  size = "md",
}: {
  src: string | null;
  name: string;
  size?: "sm" | "md";
}) {
  const dimensions = size === "sm" ? "h-9 w-9 rounded-lg" : "h-10 w-10 rounded-xl";
  return src ? (
    <img
      src={src}
      alt={name}
      className={`${dimensions} shrink-0 border border-slate-100 bg-slate-50 object-cover`}
    />
  ) : (
    <span
      aria-label={name}
      className={`grid ${dimensions} shrink-0 place-items-center bg-secondary/70 text-lg`}
    >
      🐱
    </span>
  );
}

export function AdminEmptyState({ text }: { text: string }) {
  return (
    <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">{text}</p>
  );
}
