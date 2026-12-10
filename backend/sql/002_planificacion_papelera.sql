-- A5: aplicar primero en una base de pruebas que ya tenga 001_listas_color.sql.
BEGIN;
ALTER TABLE public.tableros ADD COLUMN IF NOT EXISTS eliminado boolean NOT NULL DEFAULT false;
ALTER TABLE public.tarjetas ADD COLUMN IF NOT EXISTS fecha_inicio timestamptz,
  ADD COLUMN IF NOT EXISTS vencimiento_con_hora boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS recordatorio_minutos integer;
-- No cambiar vencimientos existentes: se interpretan como fechas sin hora.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='CHK_tableros_papelera' AND conrelid='public.tableros'::regclass) THEN
    ALTER TABLE public.tableros ADD CONSTRAINT "CHK_tableros_papelera" CHECK (NOT eliminado OR archivado);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='CHK_tarjetas_recordatorio' AND conrelid='public.tarjetas'::regclass) THEN
    ALTER TABLE public.tarjetas ADD CONSTRAINT "CHK_tarjetas_recordatorio" CHECK (recordatorio_minutos IS NULL OR (recordatorio_minutos BETWEEN 0 AND 10080 AND fecha_vencimiento IS NOT NULL AND vencimiento_con_hora));
  END IF;
END $$;
COMMIT;
