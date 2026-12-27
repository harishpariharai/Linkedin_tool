# EaseMyLeads frontend

Next.js, TypeScript and Tailwind.

```bash
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```

Checks: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.

## Folders (`src/`)

| Folder | What goes in it |
|---|---|
| `app/` | Pages (URLs) only, no logic |
| `common/` | Everything reused: components, utils, types, constants |
| `features/` | Code for one screen |
| `config/api.config.ts` | **The one file for APIs** |
| `config/app.config.ts` | Tool name and team |
| `services/` | Calls the APIs listed in `api.config.ts` |
| `store/` | Shared lead data (`useLeads`) |
| `server/` | Server-only code: reads the Google Sheet |

## Connecting a backend API

Open `src/config/api.config.ts`, set `baseUrl`, and replace the matching `null` with the path.
If the JSON differs from the `Lead` type, convert it in `API_ADAPTERS` in the same file.
The backend must allow this site's address (CORS).

Until then, leads come from the Google Sheet, and edits are saved only in the current browser.

## Keep private

Sheet IDs and API keys go in `.env.local`, which git ignores. Never commit lead data.
