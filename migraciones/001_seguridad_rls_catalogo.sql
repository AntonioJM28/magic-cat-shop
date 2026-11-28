BEGIN;

GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public
  FROM PUBLIC, anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public
  FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  app_table RECORD;
BEGIN
  FOR app_table IN
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',
      app_table.table_name
    );
  END LOOP;
END
$$;

GRANT SELECT ON TABLE public.categorias, public.productos TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read active categories" ON public.categorias;
CREATE POLICY "Public can read active categories"
  ON public.categorias
  FOR SELECT
  TO anon, authenticated
  USING (activo IS TRUE);

DROP POLICY IF EXISTS "Public can read active products" ON public.productos;
CREATE POLICY "Public can read active products"
  ON public.productos
  FOR SELECT
  TO anon, authenticated
  USING (activo IS TRUE);

COMMIT;
