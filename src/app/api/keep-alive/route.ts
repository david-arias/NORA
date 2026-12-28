import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  )
  const results = await Promise.all(
    ['projects', 'project_metadata', 'project_images'].map((table) =>
      supabase.from(table).select('id').limit(1).abortSignal(AbortSignal.timeout(10_000)),
    ),
  )
  const ok = results.every(({ error }) => !error)
  return Response.json({ ok }, { status: ok ? 200 : 503 })
}
