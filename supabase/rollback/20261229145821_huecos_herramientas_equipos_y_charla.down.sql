-- QUITA los logos de herramientas y equipos y las imágenes de contacto. Los archivos siguen en el bucket.
-- Publica antes una versión del sitio que no use esos huecos.
delete from public.site_images where slot ~ '^(tool|team|talk)-';
alter table public.site_images
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check check (
    slot in ('hero-main', 'hero-second', 'about', 'numbers-object')
    or slot ~ '^(statement-[1-8]|discipline-[a-z0-9-]{1,80}|menu-[a-z0-9-]{1,40})$');
