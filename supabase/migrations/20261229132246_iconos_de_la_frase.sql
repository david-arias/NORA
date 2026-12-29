-- NORA · Iconos de la frase animada del home (POSEIDÓN)
-- Añade ocho huecos a site_images. No toca las imágenes que ya existen.
-- Reversión: supabase/rollback/20261229132246_iconos_de_la_frase.down.sql

alter table public.site_images
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check
    check (slot in ('hero-main', 'hero-second', 'about') or slot ~ '^statement-[1-8]$');
