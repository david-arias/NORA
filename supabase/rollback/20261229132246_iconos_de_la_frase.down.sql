-- QUITA los iconos de la frase del home. Los archivos siguen en el bucket.
-- Publica antes una versión del sitio que no use los huecos statement-1 a statement-8.
delete from public.site_images where slot like 'statement-%';
alter table public.site_images
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check check (slot in ('hero-main', 'hero-second', 'about'));
