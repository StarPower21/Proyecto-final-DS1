-- WorkBoard A3.2.1: colores personalizados de listas.
-- Ejecutar una sola vez, en la rama de desarrollo autorizada, con DB_SYNC=false.
-- No ejecutar en testing mientras QA utiliza la versión anterior sin coordinación.
BEGIN;

ALTER TABLE public.listas
  ADD COLUMN color VARCHAR(7) NOT NULL DEFAULT '#FFFFFF',
  ADD CONSTRAINT "CHK_listas_color_hex"
    CHECK (color ~ '^#[0-9A-Fa-f]{6}$');

COMMIT;
