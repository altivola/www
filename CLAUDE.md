# www

The Pinguin Charming studio landing page (lists the Pichy products). See README.md for commands.

- One page: `src/pages/index.astro`. Design: the night version of the Pinguin Charming brand (playbook `02-design-system.md`): night `#141a2e` background, cream text, ice `#bfe3f2` highlight and main buttons with dark text (no yellow), Fredoka headings, Inter body, the Pichy penguin. Button and card styling is not decided yet, so keep the current shapes.
- Copy is Indonesian, casual but polite, talking to the visitor as "kamu". No first person at all: no "saya", "kami", "aku", "lu/gua", "Anda". Use passive or drop the subject ("nanti kamu dihubungi", "bikin alat digital..."). Use "gak", "buat", "udah", "aplikasi" (not "nggak", "untuk", "sudah", "app"). Product status is "Udah bisa dipakai" or "Masih ide" (use "Lagi dibikin" only once work on it has actually started). The owner's contact details (phone, email) never go on the page: visitors leave theirs in the form, and the only way to reach the owner is the link to https://jabbar-hafizh.github.io/.
- `src/worker.ts` serves `dist/` and handles `POST /api/idea` and `POST /api/subscribe` into D1 (`migrations/`). Each new entry is also emailed to the owner through Resend (secrets `RESEND_API_KEY` and `OWNER_ALERT_EMAIL`, see the Alerts section of the README).
- Run `pnpm check` and `pnpm build` before committing.
- Commit messages use conventional commits: `feat: ...`, `fix(scope): ...`, `chore: ...`, `ci: ...`, `docs: ...`, lowercase after the colon.
- Before ending a session, stop every dev server, preview, browser session and test container you started, and make sure no audio is still playing.
