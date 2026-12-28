-- HADES · ejecutar con: supabase test db
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(29);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'otro@example.test');
insert into private.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

insert into projects (id, slug, title) values
  ('10000000-0000-0000-0000-000000000001', 'borrador', 'Borrador');
insert into projects (id, slug, title, summary, problem, role, solution, permission_confirmed, status)
values ('10000000-0000-0000-0000-000000000002', 'publicado', 'Publicado', 'r', 'p', 'x', 's', true, 'published');
insert into project_metadata (project_id, label, value, is_public) values
  ('10000000-0000-0000-0000-000000000002', 'Cliente', 'Ficticio', true),
  ('10000000-0000-0000-0000-000000000002', 'Nota', 'Interna', false),
  ('10000000-0000-0000-0000-000000000001', 'Dato', '[PENDIENTE]', true);
insert into project_images (project_id, storage_path, mime_type, width, height, byte_size, alt_text, is_cover) values
  ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002/20000000-0000-0000-0000-000000000001.webp', 'image/webp', 10, 10, 10, 'Alt', true),
  ('10000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000002.webp', 'image/webp', 10, 10, 10, null, false);

select isnt((select published_at from projects where slug = 'publicado'), null, 'published_at se rellena al publicar');

-- Reglas de publicación
select throws_ok($$update projects set status = 'published' where slug = 'borrador'$$, '23514', null, 'no publica sin permiso');
select throws_ok($$update projects set status = 'published', permission_confirmed = true where slug = 'borrador'$$, '23514', null, 'no publica sin campos obligatorios');
select throws_like($$update projects set status = 'published', permission_confirmed = true, summary='r', problem='p', role='x', solution='s' where slug = 'borrador'$$, '%[PENDIENTE]%', 'no publica con datos [PENDIENTE]');
update project_metadata set value = 'ok' where label = 'Dato';
select throws_like($$update projects set status = 'published', permission_confirmed = true, summary='r', problem='p', role='x', solution='s' where slug = 'borrador'$$, '%texto alternativo%', 'no publica con imágenes sin alt');
select throws_ok($$update project_images set alt_text = null where is_cover$$, '23514', null, 'publicado: no se puede quitar el alt');
select throws_ok($$insert into project_metadata (project_id, label, value) values ('10000000-0000-0000-0000-000000000002', 'X', '[PENDIENTE]')$$, '23514', null, 'publicado: no admite [PENDIENTE]');
select throws_ok($$insert into project_metadata (project_id, label, value, kind) values ('10000000-0000-0000-0000-000000000002', 'Demo', 'javascript:alert(1)', 'link')$$, '23514', null, 'los enlaces deben ser https');
select throws_ok($$insert into project_images (project_id, storage_path, mime_type, width, height, byte_size, alt_text, is_cover) values ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002/20000000-0000-0000-0000-000000000009.webp', 'image/webp', 1, 1, 1, 'a', true)$$, '23505', null, 'una sola portada por proyecto');
select throws_ok($$insert into project_images (project_id, storage_path, mime_type, width, height, byte_size, alt_text) values ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000008.webp', 'image/webp', 1, 1, 1, 'a')$$, '23514', null, 'la ruta debe ser del mismo proyecto');

-- Visitante
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select results_eq('select slug from projects', array['publicado'], 'anon solo ve publicados');
select results_eq('select label from project_metadata', array['Cliente'], 'anon solo ve datos públicos');
select is((select count(*)::int from project_images), 1, 'anon solo ve imágenes publicadas');
select throws_ok('select permission_confirmed from projects', '42501', null, 'anon no lee permission_confirmed');
select throws_ok($$insert into projects (slug, title) values ('x', 'x')$$, '42501', null, 'anon no escribe');
select throws_ok('select * from private.admins', '42501', null, 'anon no lee admins');
select is((select count(*)::int from storage.objects), 0, 'anon no lista archivos');

-- Cuenta con sesión que no es administradora
set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000b"}';
select is((select count(*)::int from projects), 0, 'otra cuenta no ve el panel');
select throws_ok($$insert into projects (slug, title) values ('x', 'x')$$, '42501', null, 'otra cuenta no escribe');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('project-images', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000003.webp')$$, '42501', null, 'otra cuenta no sube archivos');

-- Administrador sin segundo factor
set local request.jwt.claims = '{"role":"authenticated","aal":"aal1","sub":"00000000-0000-0000-0000-00000000000a"}';
select is((select count(*)::int from projects), 0, 'admin sin MFA no ve el panel');
select throws_ok($$insert into projects (slug, title) values ('x', 'x')$$, '42501', null, 'admin sin MFA no escribe');

-- Administrador con segundo factor
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000a"}';
select is((select count(*)::int from projects), 2, 'admin ve borradores y publicados');
select lives_ok($$insert into projects (slug, title) values ('nuevo', 'Nuevo')$$, 'admin crea');
select throws_ok('select * from private.admins', '42501', null, 'admin no puede ampliar la lista de administradores');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('project-images', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000003.webp')$$, 'admin sube a una ruta válida');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('project-images', 'suelto.svg')$$, '42501', null, 'admin no sube fuera del formato');
select lives_ok($$update project_images set alt_text = 'Alt' where alt_text is null$$, 'admin edita imágenes');
select lives_ok($$update projects set status = 'published', permission_confirmed = true, summary='r', problem='p', role='x', solution='s' where slug = 'borrador'$$, 'admin publica un proyecto completo');

select * from finish();
rollback;
