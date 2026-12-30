import type { NextConfig } from 'next'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : ''
const isDev = process.env.NODE_ENV === 'development'

// Las páginas en caché no admiten nonces, por eso los scripts propios de Next necesitan
// 'unsafe-inline'. No se permite ningún dominio externo de scripts.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin}`,
  // El video de la transición se descarga entero y se reproduce desde la memoria.
  `media-src 'self' blob: ${supabaseOrigin}`,
  `connect-src 'self' ${supabaseOrigin}${isDev ? ' ws:' : ''}`,
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Pocos tamaños: el plan gratuito de Vercel incluye 5.000 transformaciones al mes.
    deviceSizes: [640, 1080, 1920],
    imageSizes: [320],
    formats: ['image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: supabaseUrl
      ? [new URL('/storage/v1/object/public/project-images/**', supabaseUrl)]
      : [],
    // Solo para el Supabase local, que se sirve desde una IP privada.
    dangerouslyAllowLocalIP: supabaseUrl?.startsWith('http://127.0.0.1') ?? false,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      ...['/admin/:path*', '/login/:path*'].map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      })),
    ]
  },
}

export default nextConfig
