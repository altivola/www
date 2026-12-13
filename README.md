# www

The Altivola website: https://www.altivola.workers.dev

One static page built with Astro and Tailwind, served by a Cloudflare Worker. The Worker also stores the two forms on the page in a D1 database:

- "Punya ide sendiri?": ideas from people who want something custom, with their WhatsApp or email
- "Mau jadi yang pertama coba?": emails of people who want to hear about new products

## Develop

```sh
pnpm install
pnpm dev        # Astro dev server, page only (the forms need the Worker)
pnpm preview    # build, then run the page and the Worker together with wrangler
pnpm check      # lint and typecheck
```

For `pnpm preview`, create the local tables once: `pnpm exec wrangler d1 migrations apply www --local`.

## Read the form entries

```sh
pnpm leads         # latest 50 ideas
pnpm subscribers   # every email on the list
```

Both need `wrangler login` with the Altivola Cloudflare account.

## Alerts

A new idea or subscriber sends a short alert to an ntfy topic, so the entries do not sit unread. The alert only says what kind of entry arrived, never what the visitor wrote. The topic URL is the Worker secret `OWNER_ALERT_URL`: it lives in `www/prod.env` in the private secrets repo, and the deploy uploads it. Subscribe to the topic in the ntfy app on your phone. Without the secret there are no alerts.

## Deploy

Pushing to `main` applies new files in `migrations/` to D1 and deploys the Worker through GitHub Actions (repo variable `DEPLOY=cloudflare`, tokens from `altivola/secrets` `ci.env`, Worker secrets from `www/prod.env`). Changing `www/prod.env` in the secrets repo starts the same job.

The entries can also be browsed in altivola-db (v0.2.3 or later) as the connection `personal/www/prod`.

## License

MIT
