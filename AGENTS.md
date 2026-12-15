# Agent Handshake

Standards and lifecycle agents live in `~/.agents` ([Waykit](https://github.com/mzworthington/waykit)).

Start from `~/.agents/AGENTS.md`. Do not bulk-read philosophy, SOPs, or skills. Do not copy the kit routing table into this file.

## Template notes

- App workspace: `cd app && pnpm …`.
- Tailwind coastal-ink UI: `app/src/index.css`, showcase at `/design-system`, assets in `design-pack/`; rebrand for your product.
- Docs are Markdown under `docs/`, rendered in-app.
- Hosting: Cloudflare Pages via Pulumi + Wrangler (no R2/catalog).

## Toolchain

Declared in `mise.toml` (Node, pnpm; optional ffmpeg). Cloud: `.cursor/environment.json` → `bin/setup-dev-env.sh`. Set `SKIP_LIFECYCLE_KIT=1` to skip cloning Waykit.

MCP: kit `default` in `.cursor/mcp.json`. Do not stack Cloudflare onto that file. For live CF work, `wk mcp cloudflare-ops --project`, then restore `wk mcp default --project`.

Before handover: `cd app && pnpm format:check && pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build`.
