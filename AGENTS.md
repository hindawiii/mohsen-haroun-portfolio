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

## Project rules
- Site content lives in `src/lib/content.ts` (defaults + localStorage store via useSyncExternalStore); every public text must come from it or `ui` in `src/lib/i18n.tsx` so `/admin` and AR/EN stay in sync.
- `/admin` is unlisted and gated by a client-side PIN hash in localStorage — it is a convenience lock, not real security, since there is no backend.
- The hero identity lanyard is lazy-loaded R3F + @react-three/rapier + meshline under `src/components/lanyard/`; its canvas is portaled into a full-width `[data-lanyard-layer]` over the hero with the hero as eventSource, so the card is never clipped and text stays clickable. Only reduced-motion, Save-Data or missing WebGL select static mode; DPR follows the screen (cap 2, 1.5 on limited hardware); offscreen/hidden scenes pause.
- Public pages use only the six fluid type utilities in `src/styles.css` (text-hero/section/title/body/small/micro); no fixed text sizes.
- Each project has its own case study page at /projects/<id> (src/routes/projects.$id.tsx); cards link there instead of a modal so each case study has its own URL. Shared card bits live in src/components/ProjectBits.tsx.
