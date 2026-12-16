# www

The Pinguin Charming website: https://www.altivola.workers.dev

Astro and Tailwind power the [product page](https://www.altivola.workers.dev/#produk), support page and privacy notice. A Cloudflare Worker stores product ideas and newsletter subscriptions in D1.

## Update the Pichy DB card

Edit the Indonesian and English copy in `src/pages/index.astro`. Use sample data for the screenshot in `public/products/pichy-db.webp` and keep its 8:5 aspect ratio. The download button uses the latest GitHub release for supported devices. Other visitors get the [download table](https://github.com/pinguincharming/pichy-db#download).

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

Both need `wrangler login` with the Cloudflare account that owns altivola.workers.dev.

## Headers and 404

`public/_headers` sets the security headers for every page and file, and a long cache for the hashed files in `_astro/`. They apply to files only, not to the Worker's own answers (the two forms set theirs in `src/worker.ts`). Unknown paths answer 404 with `src/pages/404.astro`.

## Alerts

A new idea or subscriber is emailed to the owner through Resend, so the entries do not sit unread. An idea mail has Reply-To set to the visitor's email, or a WhatsApp link when they left a phone number. At most 10 alert emails go out per hour for each form. The Worker secrets `RESEND_API_KEY` and `OWNER_ALERT_EMAIL` live in `www/prod.env` in the private secrets repo, and the deploy uploads them. With Resend's test sender (`onboarding@resend.dev`) `OWNER_ALERT_EMAIL` must be the email of the Resend account. Without both secrets there are no alerts.

## Deploy

Pushing to `main` applies new files in `migrations/` to D1 and deploys the Worker through GitHub Actions (repo variable `DEPLOY=cloudflare`, tokens from `pinguincharming/secrets` `ci.env`, Worker secrets from `www/prod.env`). Changing `www/prod.env` in the secrets repo starts the same job.

The entries can also be browsed in Pichy DB (v0.2.3 or later) as the connection `personal/www/prod`.

## License

MIT
