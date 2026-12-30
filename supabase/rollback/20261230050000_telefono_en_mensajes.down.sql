-- BORRA los teléfonos recibidos; el resto de cada mensaje se conserva. Requiere un respaldo previo.
-- Publica antes una versión del sitio que no envíe ni lea el teléfono.
drop function public.send_contact_message(text, text[], text, text, text, text);
alter table public.contact_messages drop column phone;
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
