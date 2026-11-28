import { supabase } from "@/utils/supabase";
import { ApiError } from "./client";

export interface ProductDTO {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  imageUrl: string | null;
  activo: boolean;
  createdAt: string;
  categoryId: number | null;
  categoryName?: string | null;
}

const PRODUCT_SELECT =
  "id_producto,nombre,descripcion,precio,stock,imagen_url,activo,fecha_creacion,id_categoria,categoria:categorias(nombre)";

function mapProduct(row: {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  imagen_url: string | null;
  activo: boolean | null;
  fecha_creacion: string | null;
  id_categoria: number | null;
  categoria: { nombre: string } | null;
}): ProductDTO {
  return {
    id: row.id_producto,
    nombre: row.nombre,
    descripcion: row.descripcion,
    precio: row.precio,
    stock: row.stock,
    imageUrl: row.imagen_url,
    activo: row.activo === true,
    createdAt: row.fecha_creacion ?? "",
    categoryId: row.id_categoria,
    categoryName: row.categoria?.nombre ?? null,
  };
}

async function fetchProducts(options: {
  search?: string;
  categoryId?: number;
  featured?: boolean;
}): Promise<ProductDTO[]> {
  let request = supabase
    .from("productos")
    .select(PRODUCT_SELECT)
    .eq("activo", true)
    .order("fecha_creacion", { ascending: false, nullsFirst: false })
    .order("id_producto", { ascending: false });

  const search = options.search?.trim();
  if (search) request = request.ilike("nombre", `%${search}%`);
  if (options.categoryId) request = request.eq("id_categoria", options.categoryId);
  if (options.featured) request = request.gt("stock", 0).limit(8);

  const { data, error } = await request;
  if (error) {
    throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  }

  return data.map(mapProduct);
}

export const productsApi = {
  list: async (params: { search?: string; categoryId?: number } = {}) => ({
    items: await fetchProducts(params),
  }),
  featured: async () => ({ items: await fetchProducts({ featured: true }) }),
  byId: async (id: number | string): Promise<{ item: ProductDTO }> => {
    const productId = Number(id);
    if (!Number.isSafeInteger(productId) || productId <= 0) {
      throw new ApiError("Producto no encontrado", 404);
    }

    const { data, error } = await supabase
      .from("productos")
      .select(PRODUCT_SELECT)
      .eq("id_producto", productId)
      .eq("activo", true)
      .maybeSingle();

    if (error) {
      throw new Error(`No se pudo cargar el producto: ${error.message}`);
    }
    if (!data) {
      throw new ApiError("Producto no encontrado", 404);
    }

    return { item: mapProduct(data) };
  },
};
