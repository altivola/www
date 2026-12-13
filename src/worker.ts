// Serves the static site and stores the two forms in D1.

interface Env {
  ASSETS: Fetcher
  DB: D1Database
  /** An ntfy topic URL (https://ntfy.sh/<topic>) that gets a short alert for each new idea or subscriber. */
  OWNER_ALERT_URL?: string
}

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

/**
 * Tells the owner something arrived. The alert says what kind only, never what the visitor wrote, because it
 * passes through a third party. Best effort: the entry is already saved, so a failed alert is only logged.
 */
async function alertOwner(env: Env, message: string) {
  if (!env.OWNER_ALERT_URL) return
  try {
    const target = new URL(env.OWNER_ALERT_URL)
    const topic = target.pathname.replaceAll('/', '')
    if (!topic) return
    const res = await fetch(target.origin, {
      method: 'POST',
      body: JSON.stringify({ topic, title: 'Altivola www', message, tags: ['bell'] }),
    })
    if (!res.ok) console.error(`owner alert failed with status ${res.status}`)
  } catch (error) {
    console.error('owner alert failed', error)
  }
}

/** Trimmed string, or null when empty or too long. */
function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const v = value.trim()
  return v && v.length <= max ? v : null
}

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  if (req.method !== 'POST') return null
  // Only accept posts from this site.
  const origin = req.headers.get('origin')
  if (origin && origin !== new URL(req.url).origin) return null
  try {
    const body = await req.json()
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(req.url)

    if (pathname === '/api/idea') {
      const body = await readBody(req)
      if (!body) return json(400, { error: 'bad request' })
      // Hidden field that only bots fill in. Pretend it worked.
      if (body.website) return json(200, { ok: true })
      const idea = text(body.idea, 5000)
      const contact = text(body.contact, 200)
      const name = text(body.name, 200)
      if (!idea || !contact) return json(400, { error: 'Ide sama kontaknya diisi dulu ya.' })
      await env.DB.prepare('insert into ideas (idea, name, contact) values (?, ?, ?)').bind(idea, name, contact).run()
      ctx.waitUntil(alertOwner(env, 'Ide baru masuk dari form di www.'))
      return json(200, { ok: true })
    }

    if (pathname === '/api/subscribe') {
      const body = await readBody(req)
      if (!body) return json(400, { error: 'bad request' })
      if (body.website) return json(200, { ok: true })
      const email = text(body.email, 200)?.toLowerCase()
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return json(400, { error: 'Email-nya kayaknya belum bener, cek lagi ya.' })
      const saved = await env.DB.prepare('insert into subscribers (email) values (?) on conflict (email) do nothing')
        .bind(email)
        .run()
      // An email that was already on the list is not news.
      if (saved.meta.changes > 0) ctx.waitUntil(alertOwner(env, 'Ada yang baru daftar buat dikabarin produk baru.'))
      return json(200, { ok: true })
    }

    return env.ASSETS.fetch(req)
  },
} satisfies ExportedHandler<Env>
