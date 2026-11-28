# Setup & local development

## Prerequisites

- [Mise](https://mise.jdx.dev/) (installs Node and pnpm from `mise.toml`)
- Optional for docs media: `ffmpeg` (via mise), Playwright browsers

## Quick start

```bash
# Greenfield: prompts for name/slug, creates the repo, brands it
curl -fsSL https://raw.githubusercontent.com/mzworthington/react-cloudflare-template/main/scripts/create.sh | bash && cd "$(cat "${TMPDIR:-/tmp}/react-cloudflare-template-last-dir")"

# Already cloned from “Use this template”:
bin/init-project.sh   # prompts; or --name / --slug / --origin
bin/setup-dev-env.sh
cd app && pnpm dev
```

Open [http://localhost:5173](http://localhost:5173).

`bin/setup-dev-env.sh` bootstraps [Waykit](https://github.com/mzworthington/waykit) when needed. Check the handshake with `wk align .`. Project MCP is the kit `default` profile. For live Cloudflare work, `wk mcp cloudflare-ops --project`, then restore `wk mcp default --project`.

App sources and the pnpm workspace live under `app/`. Repo docs stay in `docs/` and are imported by the in-app viewer. Product identity lives in `app/src/siteConfig.ts` (written by `bin/init-project.sh`).

## Quality checks

Named tools (see [Quality](./quality.md)): **Prettier**, **oxlint**, **TypeScript**, **knip**, **Vitest**, **Husky** + **lint-staged**, plus **CodeQL** and **Lighthouse CI** in GitHub Actions.

```bash
cd app
pnpm format:check   # Prettier
pnpm lint           # oxlint
pnpm typecheck      # TypeScript
pnpm knip           # unused code / deps
pnpm test           # Vitest
pnpm build          # production build
```

**Pre-commit:** Husky runs lint-staged (Prettier), then format:check, oxlint, typecheck, and knip on staged `app/` / `docs/` changes. After a UI change, optionally:

```bash
cd app
pnpm build && pnpm test:lighthouse
pnpm record:docs-media   # Playwright screenshots for the README
```

## Cloudflare hosting

1. Create a Cloudflare API token (Pages Edit + Zone DNS Edit if using a custom domain).
2. Follow **[Custom domains](./custom-domains.md)** for hostname layouts (subdomains on an existing zone), `.env`, bootstrap, and verify steps.
3. Secrets/var names: [cloudflare-secrets.md](./cloudflare-secrets.md). For `*.pages.dev` only:

   ```bash
   bin/set-github-deploy-secrets.sh
   ```

   The script uses `CLOUDFLARE_API_TOKEN` and `PULUMI_ACCESS_TOKEN` from the environment, and prompts for any that are unset. The account and zone ids are committed in `infra/cloudflare/hosting.yaml`.

4. Apply infra: `cd infra/cloudflare && pulumi up` (or merge to `main` for CI). Skip this when you are not attaching a custom domain.
5. Push to `main`; CI builds and runs `wrangler pages deploy`.

Without a custom domain, the site is available at `https://<pagesProjectName>.pages.dev` after the first deploy. The project name is `pagesProjectName` in `infra/cloudflare/hosting.yaml`.

**Product analytics:** the SPA reads `POSTHOG_TOKEN` (PostHog project API key). Put it in the environment or `app/.env.development.local`. Production builds on `main` bake `secrets.POSTHOG_TOKEN`. Missing token: no capture in production; in `pnpm dev` the console logs that events will be missed. Ingest defaults to `https://a.mzworthington.co.uk` (`POSTHOG_HOST` to override). The SDK uses `cookieless_mode: 'always'` and session replay is off. In PostHog, enable **Cookieless server hash mode** under project settings → Web analytics or cookieless events are dropped. Privacy notice: `/privacy`. After you fork the template, create a PostHog project for that site and set `POSTHOG_TOKEN`. The GitHub Actions secret cannot be created by an agent.

## Derived outputs

Changelog, docs screenshots, and related artifacts:

```bash
bin/sync-derived.sh
```

CI runs the same steps weekly via **Refresh derived**.
