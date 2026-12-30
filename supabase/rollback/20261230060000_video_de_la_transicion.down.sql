-- QUITA el video de la transición subido desde el panel. El archivo sigue en el bucket.
-- Publica antes una versión del sitio que no use ese hueco.
delete from public.site_images where slot = 'loader-video';
alter table public.site_images
  drop constraint site_images_path_check,
  add constraint site_images_path_check check (
    path ~ '^00000000-0000-4000-8000-000000000000/[0-9a-f-]{36}\.(webp|avif|jpg|png)$'),
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check check (
    slot in ('hero-main', 'hero-second', 'about', 'numbers-object')
    or slot ~ '^(statement-[1-8]|(discipline|tool|team)-[a-z0-9-]{1,80}|(menu|talk)-[a-z0-9-]{1,40})$');
alter policy "admin sube archivos" on storage.objects
  with check (bucket_id = 'project-images' and (select private.is_admin())
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|avif|jpg|png)$');
update storage.buckets
   set allowed_mime_types = array['image/webp', 'image/avif', 'image/jpeg', 'image/png']
 where id = 'project-images';
