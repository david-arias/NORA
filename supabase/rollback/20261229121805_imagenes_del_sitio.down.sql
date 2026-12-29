-- BORRA las referencias a las imágenes generales del sitio. Los archivos siguen en el bucket.
-- Publica antes una versión del sitio que no lea site_images.
drop table if exists public.site_images;
