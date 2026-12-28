# Puesta en marcha

**Responsables:** ÉTER y ELEUTIA · Devius crea su usuario y su contraseña.

## 1. Supabase

Hecho el 2026-12-27: el proyecto `NORA` está en la organización personal de Devius (`devius dev`, plan Free, región us-east-1), con el esquema de `supabase/migrations/` aplicado.

La cuenta de Devius está creada, autorizada en `private.admins` y con el segundo factor activo.

**Falta:** en la configuración de Auth de Supabase, desactivar el registro de usuarios nuevos (**Allow new users to sign up**) y exigir contraseñas de 12 caracteres o más.

Para autorizar otra cuenta, créala en **Authentication > Users** y ejecuta en el editor SQL:

```sql
insert into private.admins (user_id)
select id from auth.users where email = 'TU_CORREO';
```

Los cambios de esquema futuros van en un archivo nuevo de `supabase/migrations/` y se aplican por el conector o con `npx supabase db push`.

## 2. Vercel

Hecho el 2026-12-27: el proyecto `nora` está en la cuenta personal de Devius (plan Hobby), conectado a `david-arias/NORA`, con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en producción. Cada cambio en `main` se publica solo.

Usa siempre la clave que empieza por `sb_publishable_`, nunca la que empieza por `sb_secret_`. Si cambias una variable, vuelve a publicar: se aplica al construir el sitio.

## 3. Primer acceso

Entra en `/login` y activa el segundo factor **de inmediato**: hasta entonces, quien tenga tu contraseña podría activarlo antes que tú.

## 4. Comprobación final

- [ ] No es posible crear una cuenta nueva.
- [x] `/admin` sin sesión lleva a `/login`.
- [ ] Un borrador no aparece en el sitio.
- [x] Un proyecto publicado se ve con sus imágenes.
- [ ] `npm run snapshot` genera la copia, y está subida al repositorio.

## Volver atrás

Si una versión falla, usa **Instant Rollback** en Vercel. Para el esquema, consulta la [reversión](data-model.md#pruebas-y-reversión).
