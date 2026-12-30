-- BORRA todos los mensajes recibidos. Requiere un respaldo previo y la aprobación de Devius.
-- Publica antes una versión del sitio que no use el formulario ni /admin/mensajes.
drop function public.send_contact_message(text, text[], text, text, text);
drop table public.contact_messages;
