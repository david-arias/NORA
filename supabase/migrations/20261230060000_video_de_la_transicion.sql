-- NORA · Video de la transición entre páginas (POSEIDÓN + MINERVA)
-- Admite un MP4 en el bucket, solo en la carpeta del sitio y solo para el hueco loader-video.
-- No toca los archivos ni las filas que ya existen. El límite del bucket sigue en 2 MB.
-- Reversión: supabase/rollback/20261230060000_video_de_la_transicion.down.sql

update storage.buckets
   set allowed_mime_types = array['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'video/mp4']
 where id = 'project-images';

alter policy "admin sube archivos" on storage.objects
  with check (bucket_id = 'project-images' and (select private.is_admin())
    and (name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|avif|jpg|png)$'
      or name ~ '^00000000-0000-4000-8000-000000000000/[0-9a-f-]{36}\.mp4$'));

alter table public.site_images
  drop constraint site_images_slot_check,
  add constraint site_images_slot_check check (
    slot in ('hero-main', 'hero-second', 'about', 'numbers-object', 'loader-video')
    or slot ~ '^(statement-[1-8]|(discipline|tool|team)-[a-z0-9-]{1,80}|(menu|talk)-[a-z0-9-]{1,40})$'),
  drop constraint site_images_path_check,
  add constraint site_images_path_check check (
    path ~ '^00000000-0000-4000-8000-000000000000/[0-9a-f-]{36}\.(webp|avif|jpg|png|mp4)$'
    and (slot = 'loader-video') = (path like '%.mp4'));
