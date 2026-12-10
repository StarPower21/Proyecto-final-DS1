-- Solo entorno de pruebas. Requiere migracion 005.
BEGIN;
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS ultimo_acceso_en timestamptz;
-- No se rellena artificialmente: la siguiente verificacion inicia el periodo de 30 dias.
ALTER TABLE public.listas ADD COLUMN IF NOT EXISTS purgada boolean NOT NULL DEFAULT false;
ALTER TABLE public.tarjetas ADD COLUMN IF NOT EXISTS archivada boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS purgada boolean NOT NULL DEFAULT false;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='wb_lista_purga_archivo' AND conrelid='public.listas'::regclass) THEN
 ALTER TABLE public.listas ADD CONSTRAINT wb_lista_purga_archivo CHECK(NOT purgada OR archivada); END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='wb_tarjeta_purga_archivo' AND conrelid='public.tarjetas'::regclass) THEN
 ALTER TABLE public.tarjetas ADD CONSTRAINT wb_tarjeta_purga_archivo CHECK(NOT purgada OR archivada); END IF;
END $$;
CREATE INDEX IF NOT EXISTS wb_tarjetas_activas_lista ON public.tarjetas(lista_id,orden,id) WHERE NOT archivada;
COMMIT;
