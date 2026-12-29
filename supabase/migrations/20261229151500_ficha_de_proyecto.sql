-- NORA · Ficha de proyecto ampliada: tipo, claves de la solución, galería y marca de ejemplo (POSEIDÓN + MINERVA)
-- Solo añade columnas con valor inicial. No cambia los proyectos ni las imágenes que ya existen.
-- Reversión: supabase/rollback/20261229151500_ficha_de_proyecto.down.sql

alter table public.projects
  add column tagline text check (length(tagline) <= 80),
  add column highlights jsonb not null default '[]'
    check (jsonb_typeof(highlights) = 'array' and jsonb_array_length(highlights) <= 8
           and length(highlights::text) <= 6000),
  add column gallery_style text not null default 'carousel' check (gallery_style in ('carousel', 'mosaic')),
  add column is_sample boolean not null default false;
comment on column public.projects.highlights is 'Claves de la solución: lista de {title, text}.';
comment on column public.projects.is_sample is
  'Proyecto de ejemplo: el sitio lo rotula como tal y pide a los buscadores que no lo indexen.';

grant select (tagline, highlights, gallery_style, is_sample) on public.projects to anon;

-- Igual que la versión inicial; además revisa que no quede [PENDIENTE] en los campos nuevos.
create or replace function private.projects_before_write() returns trigger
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
                               new.outcome, array_to_string(new.technologies, ' '),
                               new.tagline, new.highlights::text)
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

-- Igual que la anterior, más los campos nuevos. Lo que no llega se conserva.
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
    tagline = case when p_project ? 'tagline'
                   then nullif(btrim(p_project ->> 'tagline'), '') else tagline end,
    highlights = case when p_project ? 'highlights' then coalesce((
      select jsonb_agg(jsonb_build_object('title', btrim(h.item ->> 'title'),
                                          'text', btrim(coalesce(h.item ->> 'text', ''))) order by h.position)
        from jsonb_array_elements(p_project -> 'highlights') with ordinality as h (item, position)
       where btrim(coalesce(h.item ->> 'title', '')) <> ''), '[]') else highlights end,
    gallery_style = coalesce(p_project ->> 'gallery_style', gallery_style),
    is_sample = coalesce((p_project ->> 'is_sample')::boolean, is_sample),
    started_on = (p_project ->> 'started_on')::date,
    ended_on = (p_project ->> 'ended_on')::date,
    is_featured = (p_project ->> 'is_featured')::boolean,
    sort_order = (p_project ->> 'sort_order')::integer,
    permission_confirmed = (p_project ->> 'permission_confirmed')::boolean,
    status = p_project ->> 'status'
  where id = p_id;
end;
$$;
