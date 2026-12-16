# www

The Pinguin Charming studio landing page (lists the Pichy products). See README.md for commands.

- The homepage uses Soft with a Fjord day scene and Aurora night scene. The sun or moon switches themes with a circular reveal unless motion is reduced. The first visit is light; dark only when the visitor picks it. The support page uses the same landscape and preserves the QRIS ticket.
- English is the default (16 Dec 2026), Indonesian when the visitor picks ID. The HTML is still written in Indonesian with English in data attributes; Preferences.astro hides the page until it is translated. Keep English text and accessible labels in sync. Use data-en for leaf text and data-english for placeholders, alt text or aria labels. The language buttons update the page in place so the forms keep their values.
- Copy is Indonesian, casual but polite, talking to the visitor as "kamu". No first person at all: no "saya", "kami", "aku", "lu/gua", "Anda". Use passive or drop the subject ("nanti kamu dihubungi", "bikin alat digital..."). Use "gak", "buat", "udah", "aplikasi" (not "nggak", "untuk", "sudah", "app"). Only list products people can use now ("Udah bisa dipakai"); ideas stay off the page. The owner's contact details (phone, email) never go on the page: visitors leave theirs in the form, and the only way to reach the owner is the link to https://jabbar-hafizh.github.io/.
- `src/worker.ts` serves `dist/` and handles `POST /api/idea` and `POST /api/subscribe` into D1 (`migrations/`). Each new entry is also emailed to the owner through Resend (secrets `RESEND_API_KEY` and `OWNER_ALERT_EMAIL`, see the Alerts section of the README).
- Run `pnpm check` and `pnpm build` before committing.
- Commit messages use conventional commits: `feat: ...`, `fix(scope): ...`, `chore: ...`, `ci: ...`, `docs: ...`, lowercase after the colon.
- Before ending a session, stop every dev server, preview, browser session and test container you started, and make sure no audio is still playing.
