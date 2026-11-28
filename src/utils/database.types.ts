export type Database = {
  public: {
    Tables: {
      categorias: {
        Row: {
          id_categoria: number;
          nombre: string;
          descripcion: string | null;
          activo: boolean | null;
        };
        Insert: {
          id_categoria?: number;
          nombre: string;
          descripcion?: string | null;
          activo?: boolean | null;
        };
        Update: {
          id_categoria?: number;
          nombre?: string;
          descripcion?: string | null;
          activo?: boolean | null;
        };
        Relationships: [];
      };
      productos: {
        Row: {
          id_producto: number;
          nombre: string;
          descripcion: string | null;
          precio: number;
          stock: number;
          imagen_url: string | null;
          activo: boolean | null;
          fecha_creacion: string | null;
          id_categoria: number | null;
          stock_minimo: number;
        };
        Insert: {
          id_producto?: number;
          nombre: string;
          descripcion?: string | null;
          precio: number;
          stock?: number;
          imagen_url?: string | null;
          activo?: boolean | null;
          fecha_creacion?: string | null;
          id_categoria?: number | null;
          stock_minimo?: number;
        };
        Update: {
          id_producto?: number;
          nombre?: string;
          descripcion?: string | null;
          precio?: number;
          stock?: number;
          imagen_url?: string | null;
          activo?: boolean | null;
          fecha_creacion?: string | null;
          id_categoria?: number | null;
          stock_minimo?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fk_producto_categoria";
            columns: ["id_categoria"];
            isOneToOne: false;
            referencedRelation: "categorias";
            referencedColumns: ["id_categoria"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
