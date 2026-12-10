-- Testing A5. No elimina filas. Conserva 30 dias de recuperacion desde el archivado.
BEGIN;
ALTER TABLE public.listas ADD COLUMN IF NOT EXISTS archivada_en timestamptz;
ALTER TABLE public.tarjetas ADD COLUMN IF NOT EXISTS archivada_en timestamptz;
-- No conocemos la fecha anterior: conceder 30 dias completos desde la migracion.
UPDATE public.listas SET archivada_en=now() WHERE archivada AND NOT purgada AND archivada_en IS NULL;
UPDATE public.tarjetas SET archivada_en=now() WHERE archivada AND NOT purgada AND archivada_en IS NULL;
CREATE OR REPLACE FUNCTION public.wb_fecha_archivado() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
   NEW.archivada_en := CASE WHEN NEW.archivada THEN now() ELSE NULL END;
 ELSIF NOT NEW.archivada THEN
   NEW.archivada_en := NULL;
 ELSIF NOT OLD.archivada OR OLD.archivada_en IS NULL THEN
   NEW.archivada_en := now();
 ELSE
   NEW.archivada_en := OLD.archivada_en;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS wb_fecha_archivado ON public.listas;
CREATE TRIGGER wb_fecha_archivado BEFORE INSERT OR UPDATE ON public.listas FOR EACH ROW EXECUTE FUNCTION public.wb_fecha_archivado();
DROP TRIGGER IF EXISTS wb_fecha_archivado ON public.tarjetas;
CREATE TRIGGER wb_fecha_archivado BEFORE INSERT OR UPDATE ON public.tarjetas FOR EACH ROW EXECUTE FUNCTION public.wb_fecha_archivado();
CREATE INDEX IF NOT EXISTS wb_listas_retencion ON public.listas(tablero_id,archivada_en) WHERE archivada AND NOT purgada;
CREATE INDEX IF NOT EXISTS wb_tarjetas_retencion ON public.tarjetas(lista_id,archivada_en) WHERE archivada AND NOT purgada;
-- Auditoria del sistema separada, sin atribuir la accion a un usuario real.
CREATE TABLE IF NOT EXISTS public.wb_auditoria_retencion (
 tipo text NOT NULL CHECK(tipo IN ('lista','tarjeta')), elemento_id integer NOT NULL,
 tablero_id integer NOT NULL, titulo text NOT NULL, ejecutado_en timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tipo,elemento_id)
);
CREATE OR REPLACE FUNCTION public.wb_purgar_archivados() RETURNS integer LANGUAGE plpgsql AS $$
DECLARE b record; l record; t record; total integer := 0; corte timestamptz := now()-interval '720 hours';
BEGIN
 -- Mismo orden de bloqueo que las operaciones de A9: tablero, lista, tarjeta.
 FOR b IN SELECT x.id FROM public.tableros x
   WHERE NOT x.archivado AND NOT x.eliminado AND NOT x.purgado
   AND (EXISTS (SELECT 1 FROM public.listas a WHERE a.tablero_id=x.id AND a.archivada AND NOT a.purgada AND a.archivada_en<=corte)
     OR EXISTS (SELECT 1 FROM public.tarjetas c JOIN public.listas a ON a.id=c.lista_id WHERE a.tablero_id=x.id AND NOT a.archivada AND NOT a.purgada AND c.archivada AND NOT c.purgada AND c.archivada_en<=corte))
   ORDER BY x.id LIMIT 20 FOR UPDATE OF x SKIP LOCKED
 LOOP
   FOR l IN SELECT a.id,a.nombre FROM public.listas a WHERE a.tablero_id=b.id AND a.archivada AND NOT a.purgada AND a.archivada_en<=corte ORDER BY a.id FOR UPDATE
   LOOP
     UPDATE public.listas SET purgada=true WHERE id=l.id;
     UPDATE public.tarjetas SET archivada=true,purgada=true WHERE lista_id=l.id AND NOT purgada;
     UPDATE public.tableros SET lista_final_id=NULL WHERE id=b.id AND lista_final_id=l.id;
     UPDATE public.wb_correos SET estado='omitido' WHERE estado='pendiente' AND tarjeta_id IN (SELECT id FROM public.tarjetas WHERE lista_id=l.id);
     INSERT INTO public.wb_auditoria_retencion(tipo,elemento_id,tablero_id,titulo) VALUES('lista',l.id,b.id,l.nombre) ON CONFLICT DO NOTHING;
     total:=total+1;
   END LOOP;
   FOR l IN SELECT a.id FROM public.listas a WHERE a.tablero_id=b.id AND NOT a.archivada AND NOT a.purgada AND EXISTS(SELECT 1 FROM public.tarjetas c WHERE c.lista_id=a.id AND c.archivada AND NOT c.purgada AND c.archivada_en<=corte) ORDER BY a.id FOR UPDATE
   LOOP
     FOR t IN SELECT c.id,c.titulo FROM public.tarjetas c WHERE c.lista_id=l.id AND c.archivada AND NOT c.purgada AND c.archivada_en<=corte ORDER BY c.id FOR UPDATE
     LOOP
       UPDATE public.tarjetas SET purgada=true WHERE id=t.id;
       UPDATE public.wb_correos SET estado='omitido' WHERE estado='pendiente' AND tarjeta_id=t.id;
       INSERT INTO public.wb_auditoria_retencion(tipo,elemento_id,tablero_id,titulo) VALUES('tarjeta',t.id,b.id,t.titulo) ON CONFLICT DO NOTHING;
       total:=total+1;
     END LOOP;
   END LOOP;
 END LOOP;
 RETURN total;
END $$;
REVOKE EXECUTE ON FUNCTION public.wb_purgar_archivados() FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='workboard_a5') THEN
   GRANT SELECT,INSERT ON public.wb_auditoria_retencion TO workboard_a5;
   REVOKE UPDATE,DELETE,TRUNCATE ON public.wb_auditoria_retencion FROM workboard_a5;
   GRANT EXECUTE ON FUNCTION public.wb_purgar_archivados() TO workboard_a5;
 END IF;
END $$;
COMMIT;
