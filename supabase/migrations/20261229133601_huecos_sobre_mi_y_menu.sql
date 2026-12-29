-- NORA · Huecos de imagen para «Sobre mí», las tarjetas de «Lo que hago» y el menú (POSEIDÓN)
-- Solo amplía los nombres admitidos en site_images. No toca las imágenes que ya existen.
-- Reversión: supabase/rollback/20261229133601_huecos_sobre_mi_y_menu.down.sql

alter table public.site_images
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check check (
    slot in ('hero-main', 'hero-second', 'about', 'numbers-object')
    or slot ~ '^(statement-[1-8]|discipline-[a-z0-9-]{1,80}|menu-[a-z0-9-]{1,40})$');
