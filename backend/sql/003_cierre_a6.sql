-- Ejecutar como propietario de testing-a5, nunca en production sin aprobación.
BEGIN;
ALTER TABLE public.tableros ADD COLUMN IF NOT EXISTS purgado boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS lista_final_id integer;
ALTER TABLE public.tarjetas ADD COLUMN IF NOT EXISTS cumplida_manual boolean;
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS correo_recordatorios boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS correo_invitaciones boolean NOT NULL DEFAULT true;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='CHK_tableros_purgado' AND conrelid='public.tableros'::regclass) THEN
 ALTER TABLE public.tableros ADD CONSTRAINT "CHK_tableros_purgado" CHECK (NOT purgado OR (archivado AND eliminado)); END IF;
END $$;
-- Una modificación real del checklist vuelve al modo automático.
CREATE OR REPLACE FUNCTION public.wb_reset_cumplimiento() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP = 'DELETE' THEN UPDATE public.tarjetas SET cumplida_manual=NULL WHERE id=OLD.tarjeta_id AND cumplida_manual IS NOT NULL; RETURN OLD;
 ELSIF TG_OP = 'INSERT' THEN UPDATE public.tarjetas SET cumplida_manual=NULL WHERE id=NEW.tarjeta_id AND cumplida_manual IS NOT NULL;
 ELSIF NEW.hecho IS DISTINCT FROM OLD.hecho THEN UPDATE public.tarjetas SET cumplida_manual=NULL WHERE id=NEW.tarjeta_id AND cumplida_manual IS NOT NULL;
 END IF; RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS wb_reset_cumplimiento ON public.checklist_items;
CREATE TRIGGER wb_reset_cumplimiento AFTER INSERT OR UPDATE OF hecho OR DELETE ON public.checklist_items FOR EACH ROW EXECUTE FUNCTION public.wb_reset_cumplimiento();
CREATE TABLE IF NOT EXISTS public.wb_correos (
 clave text PRIMARY KEY, tipo text NOT NULL CHECK(tipo IN ('invitacion','recordatorio')),
 tablero_id integer NOT NULL, usuario_id integer NOT NULL, tarjeta_id integer,
 fecha_vencimiento timestamptz, recordatorio_minutos integer,
 estado text NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','enviando','enviado','omitido','fallido')),
 intentos integer NOT NULL DEFAULT 0, siguiente timestamptz NOT NULL DEFAULT now(), creado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wb_correos_pendientes ON public.wb_correos(estado,siguiente);
-- Solo nuevas membresías; no crear correos para los tableros existentes.
CREATE OR REPLACE FUNCTION public.wb_encolar_invitacion() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM public.tableros WHERE id=NEW.tablero_id AND creador_id IS DISTINCT FROM NEW.usuario_id) THEN
 INSERT INTO public.wb_correos(clave,tipo,tablero_id,usuario_id) VALUES ('i:'||NEW.id,'invitacion',NEW.tablero_id,NEW.usuario_id) ON CONFLICT DO NOTHING;
 END IF; RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS wb_encolar_invitacion ON public.miembros_tablero;
CREATE TRIGGER wb_encolar_invitacion AFTER INSERT ON public.miembros_tablero FOR EACH ROW EXECUTE FUNCTION public.wb_encolar_invitacion();
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='workboard_a5') THEN
 GRANT SELECT,INSERT,UPDATE ON public.wb_correos TO workboard_a5;
 END IF;
END $$;
COMMIT;
