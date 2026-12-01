<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture Decisions

- **API service boundary.** Keep all backend calls and demo mock responses inside `src/services/api/` (`client.ts`, `config.ts`, `mockStore.ts`, `types.ts`) so the frontend can switch cleanly between labelled demo data and an external Python FastAPI + PostgreSQL stress prediction engine via `VITE_API_BASE_URL` and `VITE_USE_MOCK_API`.
- **Prediction honesty.** Never run fabricated ML calculations or hardcode prediction logic in UI components; render probabilities and uncertainty ranges only when returned by the API service and distinguish `measured`, `estimated`, and `unavailable` signals.
- **Editorial visual system.** Keep all light/dark theme colors in `oklch` semantic tokens inside `src/styles.css` with DM Serif Display and DM Sans loaded via `<link>` in `src/routes/__root.tsx`, and avoid placing photographs behind charts or numerical tables.
