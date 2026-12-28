-- NORA · Esquema inicial (POSEIDÓN + MINERVA) · ver docs/ADR-002-stack.md
-- Reversión: supabase/rollback/20261228000000_esquema_inicial.down.sql

-- Las tablas nuevas no se exponen por la API salvo permiso explícito.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 1. Administración ----------------------------------------------------------

create table private.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;
revoke all on private.admins from public, anon, authenticated, service_role;

-- Verdadero solo si la cuenta está en private.admins y la sesión pasó el segundo factor.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and exists (select 1 from private.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- 2. Tablas ------------------------------------------------------------------

create table public.projects (
  id                   uuid primary key default gen_random_uuid(),
  slug                 text not null unique
                         check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  title                text not null check (length(btrim(title)) between 1 and 120),
  summary              text check (length(summary) <= 300),
  problem              text,
  role                 text,
  solution             text,
  outcome              text,
  technologies         text[] not null default '{}',
  started_on           date,
  ended_on             date,
  status               text not null default 'draft'
                         check (status in ('draft', 'published', 'archived')),
  is_featured          boolean not null default false,
  sort_order           integer not null default 0,
  permission_confirmed boolean not null default false,
  published_at         timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (ended_on is null or started_on is null or ended_on >= started_on)
);
comment on column public.projects.permission_confirmed is
  'Permiso para mostrar nombres, imágenes o datos de terceros (ADR-001). Solo lo ve el panel.';

create table public.project_metadata (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  label      text not null check (length(btrim(label)) between 1 and 60),
  value      text not null check (length(btrim(value)) between 1 and 500),
  kind       text not null default 'text' check (kind in ('text', 'link')),
  is_public  boolean not null default true,
  sort_order integer not null default 0,
  unique (project_id, label),
  check (kind <> 'link' or value ~ '^https://[^[:space:]]+$')
);

create table public.project_images (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects (id) on delete cascade,
  storage_path text not null unique
                 check (storage_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|avif|jpg|png)$'),
  alt_text     text check (length(btrim(alt_text)) between 1 and 300),
  caption      text check (length(caption) <= 300),
  mime_type    text not null
                 check (mime_type in ('image/webp', 'image/avif', 'image/jpeg', 'image/png')),
  width        integer not null check (width > 0),
  height       integer not null check (height > 0),
  byte_size    integer not null check (byte_size between 1 and 2097152),
  is_cover     boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  check (split_part(storage_path, '/', 1) = project_id::text)
);

create index projects_public_order_idx on public.projects (sort_order, published_at desc)
  where status = 'published';
create index project_images_order_idx on public.project_images (project_id, sort_order);
create unique index project_images_one_cover_idx on public.project_images (project_id)
  where is_cover;

-- 3. Reglas de publicación (ADR-001) -------------------------------------------

create function private.has_placeholder(variadic parts text[]) returns boolean
language sql immutable set search_path = '' as $$
  select exists (select 1 from unnest(parts) p where upper(p) like '%[PENDIENTE%');
$$;
revoke all on function private.has_placeholder(text[]) from public;

create function private.projects_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();

  if new.status = 'published' then
    if not new.permission_confirmed then
      raise exception 'No se puede publicar: falta confirmar el permiso' using errcode = '23514';
    end if;
    if coalesce(btrim(new.summary), '') = '' or coalesce(btrim(new.problem), '') = ''
       or coalesce(btrim(new.role), '') = '' or coalesce(btrim(new.solution), '') = '' then
      raise exception 'No se puede publicar: faltan resumen, problema, papel o solución'
        using errcode = '23514';
    end if;
    if private.has_placeholder(new.title, new.summary, new.problem, new.role, new.solution,
                               new.outcome, array_to_string(new.technologies, ' '))
       or exists (select 1 from public.project_metadata m
                  where m.project_id = new.id and m.is_public
                    and private.has_placeholder(m.label, m.value)) then
      raise exception 'No se puede publicar: queda contenido [PENDIENTE]' using errcode = '23514';
    end if;
    if exists (select 1 from public.project_images i
               where i.project_id = new.id
                 and (i.alt_text is null or private.has_placeholder(i.alt_text, i.caption))) then
      raise exception 'No se puede publicar: hay imágenes sin texto alternativo definitivo'
        using errcode = '23514';
    end if;
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end;
$$;
revoke all on function private.projects_before_write() from public;

create trigger projects_before_write before insert or update on public.projects
  for each row execute function private.projects_before_write();

-- Impide que un proyecto ya publicado quede incompleto al editar sus datos o imágenes.
create function private.child_after_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  is_published boolean;
begin
  select p.status = 'published' into is_published
    from public.projects p where p.id = new.project_id for share;

  if is_published then
    if tg_table_name = 'project_images' then
      if new.alt_text is null or private.has_placeholder(new.alt_text, new.caption) then
        raise exception 'El proyecto está publicado: la imagen necesita texto alternativo definitivo'
          using errcode = '23514';
      end if;
    elsif new.is_public and private.has_placeholder(new.label, new.value) then
      raise exception 'El proyecto está publicado: no admite datos [PENDIENTE]'
        using errcode = '23514';
    end if;
  end if;
  return null;
end;
$$;
revoke all on function private.child_after_write() from public;

create trigger project_metadata_after_write after insert or update on public.project_metadata
  for each row execute function private.child_after_write();
create trigger project_images_after_write after insert or update on public.project_images
  for each row execute function private.child_after_write();

-- 4. Permisos y RLS ------------------------------------------------------------

alter table public.projects         enable row level security;
alter table public.project_metadata enable row level security;
alter table public.project_images   enable row level security;

revoke all on public.projects, public.project_metadata, public.project_images
  from public, anon, authenticated, service_role;

-- anon no recibe permission_confirmed: el sitio debe pedir columnas, no select=*.
grant select (id, slug, title, summary, problem, role, solution, outcome, technologies,
              started_on, ended_on, status, is_featured, sort_order, published_at, updated_at)
  on public.projects to anon;
grant select on public.project_metadata, public.project_images to anon;
grant select, insert, update, delete
  on public.projects, public.project_metadata, public.project_images to authenticated;

create policy "publico lee proyectos publicados" on public.projects
  for select to anon using (status = 'published');
create policy "publico lee datos publicados" on public.project_metadata
  for select to anon using (is_public and exists (
    select 1 from public.projects p where p.id = project_id and p.status = 'published'));
create policy "publico lee imagenes publicadas" on public.project_images
  for select to anon using (exists (
    select 1 from public.projects p where p.id = project_id and p.status = 'published'));

create policy "admin gestiona proyectos" on public.projects
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin gestiona datos" on public.project_metadata
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin gestiona imagenes" on public.project_images
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- 5. Operaciones del panel -----------------------------------------------------

-- Se ejecutan con los permisos de quien llama: RLS sigue vigente.
create function public.is_admin() returns boolean
language sql stable security invoker set search_path = '' as $$
  select private.is_admin();
$$;

-- Guarda ficha, datos extra y orden de imágenes en una sola transacción. Pasa por borrador
-- para que las reglas de publicación se comprueben una vez, sobre el resultado final.
create function public.save_project(p_id uuid, p_project jsonb, p_metadata jsonb, p_images jsonb)
returns void
language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.projects where id = p_id for update;
  if not found then
    raise exception 'El proyecto no existe' using errcode = 'P0002';
  end if;

  update public.projects set status = 'draft' where id = p_id;

  delete from public.project_metadata where project_id = p_id;
  insert into public.project_metadata (project_id, label, value, kind, is_public, sort_order)
  select p_id, m.item ->> 'label', m.item ->> 'value', m.item ->> 'kind',
         (m.item ->> 'is_public')::boolean, m.position
    from jsonb_array_elements(p_metadata) with ordinality as m (item, position);

  update public.project_images set is_cover = false where project_id = p_id and is_cover;
  update public.project_images i
     set alt_text = nullif(btrim(x.item ->> 'alt_text'), ''),
         caption = nullif(btrim(x.item ->> 'caption'), ''),
         is_cover = (x.item ->> 'is_cover')::boolean,
         sort_order = x.position
    from jsonb_array_elements(p_images) with ordinality as x (item, position)
   where i.project_id = p_id and i.id = (x.item ->> 'id')::uuid;

  update public.projects set
    slug = p_project ->> 'slug',
    title = p_project ->> 'title',
    summary = nullif(btrim(p_project ->> 'summary'), ''),
    problem = nullif(btrim(p_project ->> 'problem'), ''),
    role = nullif(btrim(p_project ->> 'role'), ''),
    solution = nullif(btrim(p_project ->> 'solution'), ''),
    outcome = nullif(btrim(p_project ->> 'outcome'), ''),
    technologies = array(select jsonb_array_elements_text(p_project -> 'technologies')),
    started_on = (p_project ->> 'started_on')::date,
    ended_on = (p_project ->> 'ended_on')::date,
    is_featured = (p_project ->> 'is_featured')::boolean,
    sort_order = (p_project ->> 'sort_order')::integer,
    permission_confirmed = (p_project ->> 'permission_confirmed')::boolean,
    status = p_project ->> 'status'
  where id = p_id;
end;
$$;

revoke all on function public.is_admin(), public.save_project(uuid, jsonb, jsonb, jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.is_admin(), public.save_project(uuid, jsonb, jsonb, jsonb)
  to authenticated;

-- 6. Storage -------------------------------------------------------------------

-- Público: sirve cada archivo a quien tenga su URL. Sin política para anon, no se puede listar.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-images', 'project-images', true, 2097152,
        array['image/webp', 'image/avif', 'image/jpeg', 'image/png']);

create policy "admin lee archivos" on storage.objects
  for select to authenticated
  using (bucket_id = 'project-images' and (select private.is_admin()));
create policy "admin sube archivos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'project-images' and (select private.is_admin())
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|avif|jpg|png)$');
create policy "admin borra archivos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-images' and (select private.is_admin()));
-- Sin política de UPDATE: una imagen no se sobrescribe, se sube otra con una ruta nueva.
