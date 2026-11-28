import { supabase } from "@/utils/supabase";

export interface CategoryDTO {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
}

export const categoriesApi = {
  list: async (): Promise<{ items: CategoryDTO[] }> => {
    const { data, error } = await supabase
      .from("categorias")
      .select("id_categoria,nombre,descripcion,activo")
      .eq("activo", true)
      .order("nombre", { ascending: true });

    if (error) {
      throw new Error(`No se pudieron cargar las categorías: ${error.message}`);
    }

    return {
      items: data.map((category) => ({
        id: category.id_categoria,
        nombre: category.nombre,
        descripcion: category.descripcion,
        activo: category.activo === true,
      })),
    };
  },
};
