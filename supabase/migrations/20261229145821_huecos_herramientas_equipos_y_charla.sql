-- NORA · Huecos de imagen para los logos de herramientas y equipos y la sección de contacto (POSEIDÓN)
-- Solo amplía los nombres admitidos en site_images. No toca las imágenes que ya existen.
-- Reversión: supabase/rollback/20261229145821_huecos_herramientas_equipos_y_charla.down.sql

alter table public.site_images
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check check (
    slot in ('hero-main', 'hero-second', 'about', 'numbers-object')
    or slot ~ '^(statement-[1-8]|(discipline|tool|team)-[a-z0-9-]{1,80}|(menu|talk)-[a-z0-9-]{1,40})$');
