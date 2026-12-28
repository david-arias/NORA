-- NORA · Contenido general del sitio administrable (POSEIDÓN + MINERVA)
-- Solo añade: no modifica ni borra proyectos, datos extra ni imágenes existentes.
-- Reversión: supabase/rollback/20261228040843_contenido_del_sitio.down.sql

-- 1. Una sola fila con los textos generales y la foto ----------------------------

create table public.site_content (
  id           boolean primary key default true check (id),
  content      jsonb not null default '{}'
                 check (jsonb_typeof(content) = 'object' and length(content::text) <= 60000),
  photo_path   text check (photo_path ~
                 '^00000000-0000-4000-8000-000000000000/[0-9a-f-]{36}\.(webp|avif|jpg|png)$'),
  photo_alt    text check (length(photo_alt) <= 300),
  photo_width  integer check (photo_width > 0),
  photo_height integer check (photo_height > 0),
  updated_at   timestamptz not null default now(),
  constraint site_content_photo_complete check (
    photo_path is null
    or (photo_width is not null and photo_height is not null
        and coalesce(btrim(photo_alt), '') <> '')),
  constraint site_content_no_placeholder check (
    upper(content::text) not like '%[PENDIENTE%'
    and upper(coalesce(photo_alt, '')) not like '%[PENDIENTE%')
);
comment on table public.site_content is
  'Textos generales y foto. Todo lo guardado aquí es público al instante; lo vacío no se muestra.';

alter table public.site_content enable row level security;
revoke all on public.site_content from public, anon, authenticated, service_role;
grant select on public.site_content to anon, authenticated;
grant update on public.site_content to authenticated;

create policy "publico lee el contenido" on public.site_content
  for select to anon using (true);
create policy "admin lee el contenido" on public.site_content
  for select to authenticated using ((select private.is_admin()));
create policy "admin edita el contenido" on public.site_content
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Vacío: el sitio usa los textos iniciales de src/lib/site.ts hasta el primer guardado.
insert into public.site_content (id) values (true);

-- 2. Disciplina de cada proyecto ---------------------------------------------------

alter table public.projects
  add column discipline text check (discipline ~ '^[a-z0-9-]{1,80}$');
comment on column public.projects.discipline is
  'Identificador de una disciplina de site_content. Si ya no existe, el proyecto queda sin categoría.';
grant select (discipline) on public.projects to anon;

-- Igual que la versión inicial, más la disciplina.
create or replace function public.save_project(p_id uuid, p_project jsonb, p_metadata jsonb, p_images jsonb)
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
    discipline = case when p_project ? 'discipline'
                      then nullif(p_project ->> 'discipline', '') else discipline end,
    started_on = (p_project ->> 'started_on')::date,
    ended_on = (p_project ->> 'ended_on')::date,
    is_featured = (p_project ->> 'is_featured')::boolean,
    sort_order = (p_project ->> 'sort_order')::integer,
    permission_confirmed = (p_project ->> 'permission_confirmed')::boolean,
    status = p_project ->> 'status'
  where id = p_id;
end;
$$;
