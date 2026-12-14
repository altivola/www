// Serves the static site and stores the two forms in D1.

interface Env {
  ASSETS: Fetcher
  DB: D1Database
  /** Entries are emailed to OWNER_ALERT_EMAIL through Resend. Both must be set, or there are no alerts. */
  RESEND_API_KEY?: string
  /** With Resend's test sender (onboarding@resend.dev) this must be the email of the Resend account. */
  OWNER_ALERT_EMAIL?: string
}

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' },
  })

/** Alert emails per hour per form, so a flood of entries cannot flood the owner's inbox or the Resend quota. */
const alertsPerHour = 10

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** A WhatsApp chat link for a phone number written the Indonesian way (0812...) or with a country code, else null. */
function whatsappLink(contact: string) {
  if (contact.includes('@')) return null
  const digits = contact.replace(/[\s().-]/g, '').replace(/^\+/, '')
  if (!/^\d{9,15}$/.test(digits)) return null
  return `https://wa.me/${digits.startsWith('0') ? `62${digits.slice(1)}` : digits}`
}

/**
 * Emails the owner a new entry. Best effort: the entry is already saved, so a failed alert is only logged,
 * and the log carries the status, never what the visitor wrote.
 */
async function alertOwner(env: Env, table: 'ideas' | 'subscribers', subject: string, text: string, replyTo?: string) {
  if (!env.RESEND_API_KEY || !env.OWNER_ALERT_EMAIL) return
  try {
    const recent = await env.DB.prepare(
      `select count(*) as total from ${table} where created_at > datetime('now', '-1 hour')`,
    ).first<{
      total: number
    }>()
    if ((recent?.total ?? 0) > alertsPerHour) return
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: 'Pinguin Charming www <onboarding@resend.dev>',
        to: [env.OWNER_ALERT_EMAIL],
        subject,
        text,
        ...(replyTo ? { reply_to: [replyTo] } : {}),
      }),
    })
    if (!res.ok) console.error(`owner alert failed with status ${res.status}`)
  } catch (error) {
    console.error('owner alert failed', error instanceof Error ? error.name : 'unknown')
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
      const whatsapp = whatsappLink(contact)
      ctx.waitUntil(
        alertOwner(
          env,
          'ideas',
          'Pinguin Charming www: ide baru',
          [
            'Ide baru dari form di www.altivola.workers.dev.',
            '',
            `Nama: ${name ?? '-'}`,
            `Kontak: ${contact}`,
            ...(whatsapp ? [`WhatsApp: ${whatsapp}`] : []),
            '',
            idea,
          ].join('\n'),
          emailPattern.test(contact) ? contact : undefined,
        ),
      )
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
      if (saved.meta.changes > 0) {
        ctx.waitUntil(
          alertOwner(
            env,
            'subscribers',
            'Pinguin Charming www: pendaftar baru',
            `Ada yang baru daftar buat dikabarin produk baru.\n\nEmail: ${email}`,
          ),
        )
      }
      return json(200, { ok: true })
    }

    return env.ASSETS.fetch(req)
  },
} satisfies ExportedHandler<Env>
