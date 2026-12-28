import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { GET } from '../src/app/api/keep-alive/route'

let server: Server
let status = 200
const call = async (authorization?: string) =>
  (await GET(new Request('http://x', { headers: authorization ? { authorization } : {} }))).status

beforeAll(async () => {
  server = createServer((_, response) => {
    response.writeHead(status, { 'content-type': 'application/json' })
    response.end(status === 200 ? '[]' : '{"message":"paused"}')
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'prueba'
})
afterAll(() => server.close())

it('rechaza todo si falta CRON_SECRET', async () => {
  delete process.env.CRON_SECRET
  expect(await call('Bearer undefined')).toBe(401)
})

it('responde 200 con la base de datos activa y 503 con ella pausada', async () => {
  process.env.CRON_SECRET = 'secreto-de-prueba'
  expect(await call()).toBe(401)
  expect(await call('Bearer secreto-de-prueba')).toBe(200)
  status = 540
  expect(await call('Bearer secreto-de-prueba')).toBe(503)
})
