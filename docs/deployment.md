# Puesta en marcha

**Responsables:** ÉTER y ELEUTIA · Los pasos de cuentas y claves los hace Devius.

## 1. Supabase

1. Crea un proyecto gratuito y guarda la contraseña de la base de datos en tu gestor de contraseñas.
2. Aplica el esquema desde esta carpeta:

```bash
npx supabase login
npx supabase link --project-ref REFERENCIA_DEL_PROYECTO
npx supabase db push
```

3. En la configuración de Auth, **desactiva el registro de usuarios nuevos** y exige contraseñas de 12 caracteres o más.
4. En **Authentication > Users**, crea tu usuario con correo confirmado.
5. En el editor SQL, autoriza tu cuenta:

```sql
insert into private.admins (user_id)
select id from auth.users where email = 'TU_CORREO';
```

## 2. Vercel

El proyecto `nora` ya existe en la cuenta personal de Devius (plan Hobby) y está conectado a `david-arias/NORA` desde el 2026-12-27. Cada cambio en `main` se publica solo. Mientras falten las variables, el sitio usa la copia de contingencia, que está vacía.

1. Añade las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Usa la clave que empieza por `sb_publishable_`, nunca la que empieza por `sb_secret_`.
2. Vuelve a publicar: las variables se aplican al construir el sitio.

## 3. Primer acceso

Entra en `/login` y activa el segundo factor **de inmediato**: hasta entonces, quien tenga tu contraseña podría activarlo antes que tú.

## 4. Comprobación final

- [ ] No es posible crear una cuenta nueva.
- [ ] `/admin` sin sesión lleva a `/login`.
- [ ] Un borrador no aparece en el sitio.
- [ ] Un proyecto publicado se ve con sus imágenes.
- [ ] `npm run snapshot` genera la copia, y está subida al repositorio.

## Volver atrás

Si una versión falla, usa **Instant Rollback** en Vercel. Para el esquema, consulta la [reversión](data-model.md#pruebas-y-reversión).
