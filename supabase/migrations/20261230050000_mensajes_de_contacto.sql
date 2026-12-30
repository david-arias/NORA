-- NORA · Mensajes del formulario de contacto (POSEIDÓN + MINERVA)
-- Solo añade: no modifica ni borra nada existente.
-- Reversión: supabase/rollback/20261230050000_mensajes_de_contacto.down.sql

create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  reason     text not null check (length(btrim(reason)) between 1 and 60),
  topics     text[] not null default '{}'
               check (cardinality(topics) <= 12 and length(array_to_string(topics, '')) <= 720),
  name       text not null check (length(btrim(name)) between 1 and 100 and name !~ '[[:cntrl:]]'),
  email      text not null check (length(email) <= 200 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  message    text not null default '' check (length(message) <= 2000),
  status     text not null default 'new' check (status in ('new', 'pending', 'contacted', 'archived')),
  created_at timestamptz not null default now()
);
comment on table public.contact_messages is
  'Datos personales de quien escribe. Solo los ve el panel; los visitantes solo envían, con send_contact_message.';
create index contact_messages_recent_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated, service_role;
grant select, delete on public.contact_messages to authenticated;
grant update (status) on public.contact_messages to authenticated;

create policy "admin lee los mensajes" on public.contact_messages
  for select to authenticated using ((select private.is_admin()));
create policy "admin cambia el estado" on public.contact_messages
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin borra los mensajes" on public.contact_messages
  for delete to authenticated using ((select private.is_admin()));

-- Única entrada para visitantes. Los límites viven aquí porque la API se puede llamar sin pasar por el sitio.
create function public.send_contact_message(
  p_reason text, p_topics text[], p_name text, p_email text, p_message text
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- Un envío cada vez: así dos peticiones simultáneas no se saltan el límite.
  perform pg_advisory_xact_lock(hashtext('contact_messages'));
  if (select count(*) from public.contact_messages
       where created_at > now() - interval '1 day') >= 80
     or (select count(*) from public.contact_messages
          where created_at > now() - interval '1 hour'
            and lower(email) = lower(btrim(p_email))) >= 3 then
    raise exception 'Demasiados mensajes' using errcode = 'P0429';
  end if;
  insert into public.contact_messages (reason, topics, name, email, message)
  values (btrim(p_reason), coalesce(p_topics, '{}'), btrim(p_name), btrim(p_email), btrim(coalesce(p_message, '')));
end;
$$;
comment on function public.send_contact_message is
  'Guarda un mensaje del formulario: 3 por hora y correo, 80 al día en total. No devuelve nada guardado.';
revoke all on function public.send_contact_message from public, anon, authenticated, service_role;
grant execute on function public.send_contact_message to anon;
