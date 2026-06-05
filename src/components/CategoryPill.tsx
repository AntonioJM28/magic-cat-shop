import type { CategoryDTO } from "@/lib/api/categories.api";

export function CategoryPill({
  category,
  active,
  onClick,
}: {
  category: CategoryDTO | null;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition border ${
        active
          ? "bg-primary text-primary-foreground border-primary shadow-sm"
          : "bg-card text-foreground border-border hover:bg-muted"
      }`}
      type="button"
    >
      {category ? category.nombre : "Todas"}
    </button>
  );
}
