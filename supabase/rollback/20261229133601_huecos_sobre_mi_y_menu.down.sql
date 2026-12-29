-- QUITA las imágenes de «Sobre mí», de las tarjetas y del menú. Los archivos siguen en el bucket.
-- Publica antes una versión del sitio que no use esos huecos.
delete from public.site_images
 where slot = 'numbers-object' or slot like 'discipline-%' or slot like 'menu-%';
alter table public.site_images
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check
    check (slot in ('hero-main', 'hero-second', 'about') or slot ~ '^statement-[1-8]$');
