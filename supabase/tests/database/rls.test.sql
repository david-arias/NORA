-- HADES · ejecutar con: supabase test db
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(99);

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

select throws_ok('select public.is_admin()', '42501', null, 'anon no llama a is_admin');

-- Cuenta con sesión que no es administradora
set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000b"}';
select is((select count(*)::int from projects), 0, 'otra cuenta no ve el panel');
select throws_ok($$insert into projects (slug, title) values ('x', 'x')$$, '42501', null, 'otra cuenta no escribe');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('project-images', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000003.webp')$$, '42501', null, 'otra cuenta no sube archivos');

select is(public.is_admin(), false, 'otra cuenta no es administradora');
select throws_ok($$select public.save_project('10000000-0000-0000-0000-000000000001', '{}', '[]', '[]')$$, 'P0002', null, 'otra cuenta no guarda con save_project');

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
select lives_ok($$insert into storage.objects (bucket_id, name) values ('project-images', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000021.mp4')$$, 'admin sube un video a la carpeta del sitio');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('project-images', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000021.mp4')$$, '42501', null, 'los proyectos no admiten video');
select lives_ok($$update project_images set alt_text = 'Alt' where alt_text is null$$, 'admin edita imágenes');
select lives_ok($$update projects set status = 'published', permission_confirmed = true, summary='r', problem='p', role='x', solution='s' where slug = 'borrador'$$, 'admin publica un proyecto completo');

select is(public.is_admin(), true, 'admin con MFA es administrador');
select lives_ok($$select public.save_project('10000000-0000-0000-0000-000000000002',
  '{"slug":"publicado","title":"Nuevo título","summary":"r","problem":"p","role":"x","solution":"s","outcome":"","technologies":["Figma"],"started_on":null,"ended_on":null,"is_featured":true,"sort_order":1,"permission_confirmed":true,"status":"published"}',
  '[{"label":"Año","value":"2026","kind":"text","is_public":true}]',
  (select jsonb_agg(jsonb_build_object('id', id, 'alt_text', 'Alt', 'caption', '', 'is_cover', true)) from project_images where project_id = '10000000-0000-0000-0000-000000000002'))$$,
  'admin guarda un proyecto publicado');
select results_eq($$select label from project_metadata where project_id = '10000000-0000-0000-0000-000000000002'$$, array['Año'], 'save_project reemplaza los datos extra');
select throws_ok($$select public.save_project('10000000-0000-0000-0000-000000000002',
  '{"slug":"publicado","title":"[PENDIENTE]","summary":"r","problem":"p","role":"x","solution":"s","technologies":[],"is_featured":false,"sort_order":1,"permission_confirmed":true,"status":"published"}', '[]', '[]')$$, '23514', null, 'save_project aplica las reglas de publicación');
select results_eq($$select title, status from projects where slug = 'publicado'$$, $$values ('Nuevo título', 'published')$$, 'un guardado rechazado no deja cambios');

-- Contenido general del sitio
reset role;
select throws_ok($$insert into site_content (id) values (false)$$, '23514', null, 'solo existe una fila de contenido');
select throws_ok($$update site_content set content = '{"intro":"[Pendiente]"}'$$, '23514', null, 'el contenido no admite [PENDIENTE]');
select throws_ok($$update site_content set photo_path = '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000001.webp', photo_width = 1, photo_height = 1$$, '23514', null, 'la foto necesita texto alternativo');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is((select count(*)::int from site_content), 1, 'anon lee el contenido');
select throws_ok($$update site_content set content = '{}'$$, '42501', null, 'anon no edita el contenido');
select lives_ok('select discipline from projects', 'anon lee la disciplina');

set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000b"}';
update site_content set content = '{"name":"intruso"}';
set local request.jwt.claims = '{"role":"authenticated","aal":"aal1","sub":"00000000-0000-0000-0000-00000000000a"}';
update site_content set content = '{"name":"sin segundo factor"}';
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000a"}';
select is((select content from site_content), '{}'::jsonb, 'ni otra cuenta ni admin sin MFA editan el contenido');
select lives_ok($$update site_content set content = '{"name":"Nuevo"}'$$, 'admin edita el contenido');
select is((select content ->> 'name' from site_content), 'Nuevo', 'el cambio del admin se guarda');
select throws_ok('delete from site_content', '42501', null, 'nadie borra el contenido desde el panel');
select throws_ok($$insert into site_content (id) values (true)$$, '42501', null, 'nadie crea otra fila desde el panel');

select lives_ok($$select public.save_project('10000000-0000-0000-0000-000000000002',
  '{"slug":"publicado","title":"T","summary":"r","problem":"p","role":"x","solution":"s","technologies":[],"discipline":"ux-ui","is_featured":true,"sort_order":1,"permission_confirmed":true,"status":"published"}', '[]', '[]')$$, 'save_project guarda la disciplina');
select is((select discipline from projects where slug = 'publicado'), 'ux-ui', 'la disciplina queda guardada');

-- Ficha ampliada
select lives_ok($$select public.save_project('10000000-0000-0000-0000-000000000002',
  '{"slug":"publicado","title":"T","summary":"r","problem":"p","role":"x","solution":"s","technologies":[],"tagline":" Identidad ","highlights":[{"title":"Uno","text":"a"},{"title":" ","text":"b"}],"gallery_style":"mosaic","is_sample":true,"is_featured":true,"sort_order":1,"permission_confirmed":true,"status":"published"}', '[]', '[]')$$, 'save_project guarda la ficha ampliada');
select results_eq($$select tagline, highlights, gallery_style, is_sample from projects where slug = 'publicado'$$,
  $$values ('Identidad', '[{"title":"Uno","text":"a"}]'::jsonb, 'mosaic', true)$$, 'limpia el tipo y descarta las claves sin título');
select lives_ok($$select public.save_project('10000000-0000-0000-0000-000000000002',
  '{"slug":"publicado","title":"T","summary":"r","problem":"p","role":"x","solution":"s","technologies":[],"is_featured":true,"sort_order":1,"permission_confirmed":true,"status":"published"}', '[]', '[]')$$, 'una versión anterior del panel sigue guardando');
select is((select tagline from projects where slug = 'publicado'), 'Identidad', 'lo que no llega se conserva');
select throws_like($$update projects set highlights = '[{"title":"[PENDIENTE]","text":""}]' where slug = 'publicado'$$, '%[PENDIENTE]%', 'las claves no admiten [PENDIENTE]');
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select lives_ok('select tagline, highlights, gallery_style, is_sample from projects', 'anon lee la ficha ampliada');

-- Imágenes del sitio
reset role;
insert into site_images (slot, path, width, height) values ('hero-main', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000011.png', 10, 10);
select throws_ok($$insert into site_images (slot, path, width, height) values ('about', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000012.png', 1, 1)$$, '23514', null, 'la foto de «Sobre mí» necesita texto alternativo');
select throws_ok($$insert into site_images (slot, path, width, height) values ('otro', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000013.png', 1, 1)$$, '23514', null, 'solo existen los huecos previstos');
select lives_ok($$insert into site_images (slot, path, width, height) values ('statement-8', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000017.png', 1, 1)$$, 'la frase admite ocho iconos');
select throws_ok($$update site_images set slot = 'statement-9' where slot = 'statement-8'$$, '23514', null, 'la frase no admite un noveno icono');
select lives_ok($$update site_images set slot = 'discipline-diseno-grafico' where slot = 'statement-8'$$, 'cada disciplina admite su imagen');
select lives_ok($$update site_images set slot = 'menu-head' where slot = 'discipline-diseno-grafico'$$, 'el menú admite sus imágenes');
select lives_ok($$update site_images set slot = 'tool-figma' where slot = 'menu-head'$$, 'cada herramienta admite su logo');
select lives_ok($$update site_images set slot = 'team-uno' where slot = 'tool-figma'$$, 'cada equipo admite su logo');
select lives_ok($$update site_images set slot = 'menu-head' where slot = 'team-uno'$$, 'vuelve al menú');
select throws_ok($$update site_images set slot = 'menu-Head' where slot = 'menu-head'$$, '23514', null, 'los huecos del menú solo llevan minúsculas, números y guiones');
delete from site_images where slot = 'menu-head';
select throws_ok($$update site_images set path = '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000014.png'$$, '23514', null, 'la imagen debe estar en la carpeta del sitio');
select throws_ok($$insert into site_images (slot, path, width, height) values ('hero-second', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000022.mp4', 1, 1)$$, '23514', null, 'un hueco de imagen no admite video');
select throws_ok($$insert into site_images (slot, path, width, height) values ('loader-video', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000022.png', 1, 1)$$, '23514', null, 'la transición no admite una imagen');
select throws_ok($$insert into site_images (slot, path, width, height) values ('loader-video', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000022.mp4', 1, 1)$$, '23514', null, 'el video debe estar en la carpeta del sitio');
select lives_ok($$insert into site_images (slot, path, width, height) values ('loader-video', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000022.mp4', 1, 1)$$, 'la transición admite su video');
select lives_ok($$delete from site_images where slot = 'loader-video'$$, 'el video se quita');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is((select count(*)::int from site_images), 1, 'anon lee las imágenes del sitio');
select throws_ok('delete from site_images', '42501', null, 'anon no borra imágenes del sitio');

set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000b"}';
select throws_ok($$insert into site_images (slot, path, width, height) values ('hero-second', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000015.png', 1, 1)$$, '42501', null, 'otra cuenta no pone imágenes');
delete from site_images;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000a"}';
select is((select count(*)::int from site_images), 1, 'otra cuenta no borra imágenes');
select lives_ok($$insert into site_images (slot, path, width, height) values ('hero-second', '00000000-0000-4000-8000-000000000000/20000000-0000-0000-0000-000000000016.png', 1, 1)$$, 'admin pone imágenes');
select lives_ok($$delete from site_images where slot = 'hero-main'$$, 'admin quita imágenes');

-- Mensajes del formulario
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select lives_ok($$select send_contact_message('Una oferta', array['UX'], ' Ana ', 'ana@example.test', 'Hola')$$, 'un visitante envía un mensaje');
select throws_ok('select * from contact_messages', '42501', null, 'un visitante no lee mensajes');
select throws_ok($$insert into contact_messages (reason, name, email) values ('x', 'x', 'x@example.test')$$, '42501', null, 'un visitante no escribe en la tabla');
select throws_ok($$select send_contact_message('Una oferta', '{}', 'Ana', 'sin-arroba', '')$$, '23514', null, 'el correo debe ser válido');
select throws_ok($$select send_contact_message('Una oferta', '{}', E'Ana\nBcc: x', 'ana@example.test', '')$$, '23514', null, 'el nombre no admite saltos de línea');
select throws_ok($$select send_contact_message('Una oferta', '{}', 'Ana', 'ana@example.test', repeat('a', 2001))$$, '23514', null, 'el mensaje tiene un máximo');
select lives_ok($$select send_contact_message('Llamada', '{}', 'Luz', 'luz@example.test', '', ' +57 (300) 123-4567 ')$$, 'admite un teléfono con código de país');
select throws_ok($$select send_contact_message('Llamada', '{}', 'Luz', 'luz@example.test', '', '300 123 4567')$$, '23514', null, 'el teléfono necesita el código del país');
select lives_ok($$select send_contact_message('Otra cosa', null, 'Ana', 'ANA@example.test', null) from generate_series(1, 2)$$, 'admite tres por hora');
select throws_ok($$select send_contact_message('Otra cosa', null, 'Ana', 'ana@example.test', null)$$, 'P0429', null, 'frena el cuarto del mismo correo');

set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000b"}';
select is((select count(*)::int from contact_messages), 0, 'otra cuenta no lee mensajes');
delete from contact_messages;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal1","sub":"00000000-0000-0000-0000-00000000000a"}';
select is((select count(*)::int from contact_messages), 0, 'admin sin MFA no lee mensajes');
delete from contact_messages;
set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"00000000-0000-0000-0000-00000000000a"}';
select is((select count(*)::int from contact_messages), 4, 'admin lee los mensajes y nadie más los borró');
select is((select name || '/' || status from contact_messages where message = 'Hola'), 'Ana/new', 'entra limpio y como nuevo');
select is((select phone from contact_messages where name = 'Luz'), '+57 (300) 123-4567', 'el teléfono se guarda sin espacios sobrantes');
select lives_ok($$update contact_messages set status = 'pending' where message = 'Hola'$$, 'admin cambia el estado');
select throws_ok($$update contact_messages set status = 'otro'$$, '23514', null, 'solo existen los estados previstos');
select throws_ok($$update contact_messages set message = 'x'$$, '42501', null, 'nadie reescribe un mensaje');
delete from contact_messages where message = 'Hola';
select is((select count(*)::int from contact_messages), 3, 'admin borra un mensaje');

select * from finish();
rollback;
