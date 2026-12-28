-- BORRA todos los proyectos, datos e imágenes registradas. Haz antes un respaldo (ADR-002).
-- Vacía y elimina el bucket project-images desde el panel de Supabase.
begin;
drop policy if exists "admin lee archivos"   on storage.objects;
drop policy if exists "admin sube archivos"  on storage.objects;
drop policy if exists "admin borra archivos" on storage.objects;
drop function if exists public.save_project(uuid, jsonb, jsonb, jsonb), public.is_admin();
drop table if exists public.project_images, public.project_metadata, public.projects;
drop function if exists private.child_after_write(), private.projects_before_write(),
  private.has_placeholder(text[]), private.is_admin();
drop table if exists private.admins;
drop schema if exists private;
commit;
