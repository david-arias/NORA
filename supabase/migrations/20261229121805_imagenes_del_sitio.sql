-- NORA · Imágenes del sitio que se cambian desde el panel (POSEIDÓN + MINERVA)
-- Un hueco por imagen: las dos de la portada y la foto de «Sobre mí».
-- Reversión: supabase/rollback/20261229121805_imagenes_del_sitio.down.sql

create table public.site_images (
  slot       text primary key check (slot in ('hero-main', 'hero-second', 'about')),
  path       text not null unique check (path ~
               '^00000000-0000-4000-8000-000000000000/[0-9a-f-]{36}\.(webp|avif|jpg|png)$'),
  alt        text not null default ''
               check (length(alt) <= 300 and upper(alt) not like '%[PENDIENTE%'),
  width      integer not null check (width > 0),
  height     integer not null check (height > 0),
  updated_at timestamptz not null default now(),
  -- Las de la portada pueden ser decorativas; la foto siempre se describe.
  constraint site_images_about_alt check (slot <> 'about' or btrim(alt) <> '')
);
comment on table public.site_images is
  'Imágenes generales del sitio, una por hueco. Un hueco sin fila usa la ilustración propia o no se muestra.';

alter table public.site_images enable row level security;
revoke all on public.site_images from public, anon, authenticated, service_role;
grant select on public.site_images to anon;
grant select, insert, update, delete on public.site_images to authenticated;

create policy "publico lee las imagenes del sitio" on public.site_images
  for select to anon using (true);
create policy "admin gestiona las imagenes del sitio" on public.site_images
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

insert into public.site_images (slot, path, alt, width, height)
select 'about', photo_path, photo_alt, photo_width, photo_height
  from public.site_content where photo_path is not null;
