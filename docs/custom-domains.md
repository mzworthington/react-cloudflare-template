# Custom domains

Attach subdomain hostname(s) to the Cloudflare Pages project on an **existing active zone**. This template repo commits its own account id, zone id, and hostname so the template site can deploy. `bin/init-project.sh` replaces those with placeholders. API tokens stay in **local `.env`** (gitignored) or **GitHub Actions secrets**. See also [secrets checklist](./cloudflare-secrets.md).

## What you get

| Layer             | Role                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------- |
| **Pages project** | `pagesProjectName` in `infra/cloudflare/hosting.yaml` (also `https://<name>.pages.dev`) |
| **Pulumi**        | Creates the Pages project, DNS CNAMEs, and Pages custom domains                         |
| **CI deploy**     | Builds `app/dist` and runs `wrangler pages deploy` on `main`                            |
| **`SITE_ORIGIN`** | App public URL (canonical/SEO); set with `bin/init-project.sh --origin`                 |

You can ship on `*.pages.dev` only, then add a custom subdomain later.

## Prerequisites

1. An **existing, active Cloudflare zone** for your domain (e.g. `example.com`). This template assumes subdomains only; it does not create zones or configure registrar nameservers.
2. An API token with:
   - Account → **Cloudflare Pages: Edit**
   - Zone → **Zone: Read**
   - Zone → **DNS: Edit**
3. `gh` authenticated to the target repo, and `pulumi login` (the bootstrap script can mint a CI token).

## Hostname layout

| Setting                              | Example                                         |
| ------------------------------------ | ----------------------------------------------- |
| `DOMAIN`                             | `example.com` (the **zone** name in Cloudflare) |
| `pagesHostnames` in `hosting.yaml`   | `app.example.com`                               |
| `pagesProjectName` in `hosting.yaml` | same as init slug (e.g. `my-app`)               |
| `--origin`                           | `https://app.example.com`                       |

Multiple subdomains: list each under `pagesHostnames` in `infra/cloudflare/hosting.yaml`.

### No custom domain yet

Leave `pagesHostnames` empty until you have a hostname. After the first `main` deploy, open `https://<pagesProjectName>.pages.dev`.

## Step-by-step

### 1. Customize the app origin

```bash
bin/init-project.sh --name "My App" --slug my-app \
  --origin https://app.example.com
```

Or run `bin/init-project.sh` with no flags and answer the prompts.

This writes `SITE_ORIGIN` in `app/src/siteConfig.ts`. Re-run with `--force` to change later.

### 2. Local `.env` (recommended)

```bash
cp .env.example .env
```

Edit the zone name, and put the Pages project and hostnames in `infra/cloudflare/hosting.yaml`:

```bash
PULUMI_STACK=prod
DOMAIN=example.com
CLOUDFLARE_API_TOKEN=...   # or use Bitwarden (BWS_*); see secrets doc
```

`.env` is gitignored. Do not put real domains in README or `siteConfig` defaults inside a public template.

### 3. Bootstrap secrets + Pulumi config

```bash
gh auth login
pulumi login
setup-cloudflare-hosting
```

The script:

- Checks `zoneId` in `hosting.yaml` against the active zone named by `DOMAIN`
- Writes **GitHub** secrets (`CLOUDFLARE_API_TOKEN`, `PULUMI_ACCESS_TOKEN`). Account id, zone id, Pages name, and hostnames stay in `hosting.yaml`.
- Writes **gitignored** `infra/cloudflare/Pulumi.<stack>.yaml`

### 4. Apply infrastructure

```bash
cd infra/cloudflare && pulumi up
```

Or push infra changes to `main` and approve the **pulumi-prod** GitHub Environment.

Pulumi creates:

- Cloudflare Pages project
- Proxied CNAME(s) for each subdomain → the Pages `*.pages.dev` target
- Pages custom domain attachment(s)

### 5. Deploy the site

Push to `main` (or wait for the next CI run). Wrangler uploads `app/dist`.

### 6. Verify

1. `https://<pagesProjectName>.pages.dev`: always works after deploy.
2. `https://<your-subdomain>`: after DNS propagates (usually minutes on Cloudflare).
3. Cloudflare dashboard → **Pages** → project → **Custom domains** shows Active.

## Where configuration lives

| Concern                              | Local                               | CI                                       |
| ------------------------------------ | ----------------------------------- | ---------------------------------------- |
| API token                            | `.env` / Bitwarden                  | GitHub **secret** `CLOUDFLARE_API_TOKEN` |
| Account id, zone id, name, hostnames | `infra/cloudflare/hosting.yaml`     | Same committed file                      |
| Pulumi access token                  | `.env` / Bitwarden                  | GitHub **secret** `PULUMI_ACCESS_TOKEN`  |
| Public site origin in the SPA        | `SITE_ORIGIN` via `init-project.sh` | Built into the app bundle                |

## Troubleshooting

| Symptom                                             | Check                                                                                                                              |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Zone missing or not active                          | Add the zone in Cloudflare and wait until it is **Active** before running bootstrap. This template does not configure nameservers. |
| Custom domain pending                               | DNS CNAME exists and is proxied (orange cloud); wait for SSL.                                                                      |
| CI Pulumi fails on hostnames                        | Edit `infra/cloudflare/hosting.yaml` `pagesHostnames`.                                                                             |
| Wrong site origin in HTML/meta                      | Re-run `bin/init-project.sh --origin https://… --force` and redeploy.                                                              |
| Token denied                                        | Token needs Pages Edit + Zone Read + DNS Edit on the correct account/zone.                                                         |
| Wrong zone in Pulumi (`zoneName` is another domain) | `hosting.yaml` `zoneId` is for a different site. Set the zone id for `DOMAIN` and re-run bootstrap. Prefer a BWS project per site. |

## Related

- [Setup](./setup.md): local app + quality
- [Secrets checklist](./cloudflare-secrets.md): token scopes and var names
- [Workflows](./workflows.md): CI deploy + Pulumi approval gate
- [ADR 0001](./ADRs/0001-cloudflare-pages-pulumi-wrangler.md): why Pages + Pulumi + Wrangler
