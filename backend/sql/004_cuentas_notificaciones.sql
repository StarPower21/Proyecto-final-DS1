-- Ejecutar después de 003, como propietario de testing-a5.
BEGIN;
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS correo_verificado_en timestamptz,
 ADD COLUMN IF NOT EXISTS acceso_deshabilitado boolean NOT NULL DEFAULT false;
ALTER TABLE public.usuarios ALTER COLUMN correo_invitaciones SET DEFAULT false;
-- Una solicitud activa por usuario; guardar solo HMAC del código, no el código.
CREATE TABLE IF NOT EXISTS public.wb_codigos_acceso (
 usuario_id integer PRIMARY KEY REFERENCES public.usuarios(id) ON DELETE CASCADE,
 reto uuid NOT NULL UNIQUE, huella text NOT NULL,
 creado_en timestamptz NOT NULL DEFAULT now(), vence_en timestamptz NOT NULL,
 intentos integer NOT NULL DEFAULT 0 CHECK(intentos BETWEEN 0 AND 5), usado boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS public.wb_sesiones (
 id uuid PRIMARY KEY, usuario_id integer NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
 creado_en timestamptz NOT NULL DEFAULT now(), actividad timestamptz NOT NULL DEFAULT now(),
 vence_en timestamptz NOT NULL, revocada boolean NOT NULL DEFAULT false, correo_confirmado boolean NOT NULL DEFAULT false
);
ALTER TABLE public.wb_sesiones ADD COLUMN IF NOT EXISTS correo_confirmado boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS wb_sesiones_usuario ON public.wb_sesiones(usuario_id);
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='workboard_a5') THEN
 GRANT SELECT,INSERT,UPDATE,DELETE ON public.wb_codigos_acceso,public.wb_sesiones TO workboard_a5;
 END IF;
END $$;
-- Avisos de cumplimiento: se compara el estado al final de la transacción.
ALTER TABLE public.wb_correos DROP CONSTRAINT IF EXISTS wb_correos_tipo_check;
ALTER TABLE public.wb_correos ADD CONSTRAINT wb_correos_tipo_check CHECK(tipo IN ('invitacion','recordatorio','cumplimiento'));
CREATE TABLE IF NOT EXISTS public.wb_cumplimiento_estado(
 tarjeta_id integer PRIMARY KEY REFERENCES public.tarjetas(id) ON DELETE CASCADE, cumplida boolean NOT NULL
);
INSERT INTO public.wb_cumplimiento_estado(tarjeta_id,cumplida)
 SELECT t.id,coalesce(t.cumplida_manual,EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id) AND NOT EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id AND NOT c.hecho)) FROM public.tarjetas t ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.wb_notificar_cumplimiento() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE tid integer; estado boolean; cambio boolean;
BEGIN
 IF TG_TABLE_NAME='tarjetas' THEN tid:=NEW.id;
 ELSIF TG_OP='DELETE' THEN tid:=OLD.tarjeta_id;
 ELSE tid:=NEW.tarjeta_id; END IF;
 SELECT coalesce(t.cumplida_manual,EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id) AND NOT EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id AND NOT c.hecho)) INTO estado FROM public.tarjetas t WHERE t.id=tid;
 IF NOT FOUND THEN RETURN NULL; END IF;
 INSERT INTO public.wb_cumplimiento_estado(tarjeta_id,cumplida) VALUES(tid,estado)
 ON CONFLICT(tarjeta_id) DO UPDATE SET cumplida=excluded.cumplida WHERE wb_cumplimiento_estado.cumplida IS DISTINCT FROM excluded.cumplida RETURNING cumplida INTO cambio;
 IF cambio IS TRUE THEN
 INSERT INTO public.wb_correos(clave,tipo,tablero_id,usuario_id,tarjeta_id)
 SELECT 'c:'||t.id||':'||u.id||':'||txid_current(),'cumplimiento',b.id,u.id,t.id
 FROM public.tarjetas t JOIN public.listas l ON l.id=t.lista_id JOIN public.tableros b ON b.id=l.tablero_id
 JOIN public.tarjeta_responsables tr ON tr.tarjeta_id=t.id JOIN public.usuarios u ON u.id=tr.usuario_id
 JOIN public.miembros_tablero m ON m.usuario_id=u.id AND m.tablero_id=b.id
 WHERE t.id=tid AND NOT b.archivado AND NOT b.eliminado AND NOT b.purgado AND NOT l.archivada AND u.correo_recordatorios AND u.correo_verificado_en IS NOT NULL AND NOT u.acceso_deshabilitado ON CONFLICT DO NOTHING;
 END IF; RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS wb_aviso_tarjeta ON public.tarjetas;
CREATE CONSTRAINT TRIGGER wb_aviso_tarjeta AFTER UPDATE ON public.tarjetas DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (OLD.cumplida_manual IS DISTINCT FROM NEW.cumplida_manual) EXECUTE FUNCTION public.wb_notificar_cumplimiento();
DROP TRIGGER IF EXISTS wb_aviso_checklist ON public.checklist_items;
CREATE CONSTRAINT TRIGGER wb_aviso_checklist AFTER INSERT OR UPDATE OR DELETE ON public.checklist_items DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.wb_notificar_cumplimiento();
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='workboard_a5') THEN
 GRANT SELECT,INSERT,UPDATE ON public.wb_cumplimiento_estado TO workboard_a5;
 END IF;
END $$;
COMMIT;
