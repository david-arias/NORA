-- NORA · Teléfono opcional de quien escribe (POSEIDÓN + MINERVA)
-- Añade una columna y sustituye la función de envío. No cambia ni borra mensajes.
-- Reversión: supabase/rollback/20261230043836_telefono_en_mensajes.down.sql

alter table public.contact_messages
  add column phone text not null default ''
    check (phone = '' or (phone ~ '^\+[0-9][0-9 ().-]*$' and length(phone) <= 30
           and length(regexp_replace(phone, '[^0-9]', '', 'g')) between 7 and 15));
comment on column public.contact_messages.phone is
  'Con el código del país, para poder abrir WhatsApp. Vacío si no lo dejó.';

-- Se sustituye en lugar de añadir otra: dos versiones con el mismo nombre confunden a la API.
-- p_phone tiene valor por defecto, así que la versión anterior del sitio sigue enviando.
drop function public.send_contact_message(text, text[], text, text, text);
create function public.send_contact_message(
  p_reason text, p_topics text[], p_name text, p_email text, p_message text, p_phone text default ''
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
  insert into public.contact_messages (reason, topics, name, email, message, phone)
  values (btrim(p_reason), coalesce(p_topics, '{}'), btrim(p_name), btrim(p_email),
          btrim(coalesce(p_message, '')), btrim(coalesce(p_phone, '')));
end;
$$;
comment on function public.send_contact_message is
  'Guarda un mensaje del formulario: 3 por hora y correo, 80 al día en total. No devuelve nada guardado.';
revoke all on function public.send_contact_message from public, anon, authenticated, service_role;
grant execute on function public.send_contact_message to anon;
