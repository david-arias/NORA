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

1. Crea la cuenta con el GitHub `david-arias`, en el plan Hobby.
2. Importa `david-arias/NORA`. Vercel detecta Next.js.
3. Añade las variables **solo en Production**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `CRON_SECRET`. Usa la clave que empieza por `sb_publishable_`, nunca la que empieza por `sb_secret_`.
4. Publica. Las vistas previas usan la copia de contingencia y no tocan los datos reales.

## 3. Primer acceso

Entra en `/login` y activa el segundo factor **de inmediato**: hasta entonces, quien tenga tu contraseña podría activarlo antes que tú.

## 4. Segunda vía anti-pausa

En GitHub, dentro de **Settings > Secrets and variables > Actions**, crea el secreto `CRON_SECRET` (el mismo valor que en Vercel) y la variable `SITE_URL` (la dirección del sitio, sin barra final). Después, ejecuta una vez el flujo `keep-alive` a mano y comprueba que termina bien.

## 5. Comprobación final

- [ ] No es posible crear una cuenta nueva.
- [ ] `/admin` sin sesión lleva a `/login`.
- [ ] Un borrador no aparece en el sitio.
- [ ] Un proyecto publicado se ve con sus imágenes.
- [ ] En Vercel, los tres Cron Jobs aparecen activos.
- [ ] `npm run snapshot` genera la copia, y está subida al repositorio.

## Volver atrás

Si una versión falla, usa **Instant Rollback** en Vercel. Para el esquema, consulta la [reversión](data-model.md#pruebas-y-reversión).
