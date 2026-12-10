-- Ejecutar despues de 004, solo en testing-a5 durante pruebas.
BEGIN;
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS nombres varchar(100), ADD COLUMN IF NOT EXISTS apellidos varchar(100);
-- Las cuentas anteriores conservan nombre completo; no se adivina la separacion.
CREATE TABLE IF NOT EXISTS public.wb_recuperaciones (
 usuario_id integer PRIMARY KEY REFERENCES public.usuarios(id) ON DELETE CASCADE,
 huella text UNIQUE NOT NULL, vence_en timestamptz NOT NULL, usado boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS public.wb_limite_recuperacion (
 huella text PRIMARY KEY, solicitado_en timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.wb_invitaciones_pendientes (
 id uuid PRIMARY KEY, tablero_id integer NOT NULL REFERENCES public.tableros(id) ON DELETE CASCADE,
 actor_id integer NOT NULL REFERENCES public.usuarios(id), email text NOT NULL,
 rol text NOT NULL CHECK(rol IN ('admin','miembro','observador')),
 huella text UNIQUE NOT NULL, creado_en timestamptz NOT NULL DEFAULT now(), vence_en timestamptz NOT NULL,
 estado text NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','aceptada','cancelada','fallida')),
 UNIQUE(tablero_id,email)
);
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='workboard_a5') THEN
 GRANT SELECT,INSERT,UPDATE ON public.wb_recuperaciones,public.wb_invitaciones_pendientes TO workboard_a5;
 GRANT SELECT,INSERT,UPDATE,DELETE ON public.wb_limite_recuperacion TO workboard_a5;
 END IF;
END $$;
COMMIT;
