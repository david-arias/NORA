-- BORRA los textos generales y la disciplina de cada proyecto. Los proyectos y sus imágenes se conservan.
-- Publica antes una versión del sitio que no lea site_content.
begin;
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
    started_on = (p_project ->> 'started_on')::date,
    ended_on = (p_project ->> 'ended_on')::date,
    is_featured = (p_project ->> 'is_featured')::boolean,
    sort_order = (p_project ->> 'sort_order')::integer,
    permission_confirmed = (p_project ->> 'permission_confirmed')::boolean,
    status = p_project ->> 'status'
  where id = p_id;
end;
$$;
alter table public.projects drop column if exists discipline;
drop table if exists public.site_content;
commit;
