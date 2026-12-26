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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture
- Install the owner-requested Google Tag Manager container once in the root; its verified GA4 stream replaces direct gtag config so analytics is not installed twice.
- Use TanStack Start with the root AppProvider for shared UI state; real app data goes through the RLS-scoped Cloud client and protected RPC operations, while the explicitly marked demo uses sample data.
- Keep membership roles in user_roles, never in user-editable profiles; role and ownership checks must happen in the Cloud operations, not only in the UI.
- Link employees through unused email invitations consumed in the managed sign-in hook; the owner role is assigned by migration, never by first login.
- Record every insert, update and delete of store payments as a hash-chained block written only by a database trigger; app code never writes blocks, so the chain stays an independent audit trail.
- Bulk spreadsheet data enters through the in-app CSV importers with a per-row origin key, never through migrations or seed files; this keeps company financial data out of the repository and makes re-imports idempotent.
- Keep HR and content records (feedback, messages, documents, evaluations, goals, vacations, hour bank, health, recipe sheets, trainings, moments, company settings) as typed rows of one team-records table written only through its protected RPC; visibility rules live in its RLS policy and are mirrored by the pure `podeVer` function, so new record kinds need no new table.
- Take subscriptions through Lovable Payments on Stripe with the shared gateway client; the payment environment is derived on the server from the build's client token, never from caller input, and subscription rows are written only by the signed webhook. Plan limits are enforced by a database trigger, with the UI check only for guidance.
- Keep public tax reference tables (NCM products and services of the tax reform) as read-only database tables loaded from the user's spreadsheets, never as arrays in code files; tax rates and formulas live in pure functions in `src/lib` so they are tested and the server bundle stays small.

- Workspace-owned Google and TikTok connector operations use narrow authenticated server functions and require the connector owner's immutable app user ID plus a database gestor role; never expose workspace accounts to other tenants or offer arbitrary API forwarding.
