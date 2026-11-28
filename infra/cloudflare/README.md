# Cloudflare infrastructure (Pulumi)

Pages project + custom **subdomain** hostnames on an existing active zone, plus optional Web Analytics (RUM) and Observatory scheduled tests. The SPA is built in CI and deployed with `wrangler pages deploy`.

Zone-level Web Analytics is **opt-in** (`enableWebAnalytics`, default `false`) so clones on a shared apex do not create a second RUM site. When this stack owns the zone, set it true (`autoInstall` + `enabled`). Shared-apex forks rely on the zone-owner site.

Account id, zone id, Pages project, and hostnames live in committed `hosting.yaml`. API tokens stay in Bitwarden or GitHub Actions secrets. See [Custom domains](../../docs/custom-domains.md) and [secrets checklist](../../docs/cloudflare-secrets.md).

| Resource | Purpose |
|----------|---------|
| `PagesProject` | Direct-upload Pages project |
| `DnsRecord` / `PagesDomain` | Proxied CNAME + hostname binding per `pagesHostnames` entry |
| `WebAnalyticsSite` | Zone RUM site - opt-in via `enableWebAnalytics` (default off on shared zones) |
| `ObservatoryScheduledTest` | Synthetic Speed test per Pages hostname |

If Web Analytics or Observatory was enabled in the dashboard first, import before `pulumi up`:

```bash
pulumi import 'cloudflare:index/webAnalyticsSite:WebAnalyticsSite' web-analytics '<account_id>/<site_id>'
pulumi import 'cloudflare:index/observatoryScheduledTest:ObservatoryScheduledTest' observatory-<safe-hostname> '<zone_id>/<url>'
```

## Quick setup

```bash
# Prefer BWS; or cp ../../.env.example ../../.env and edit DOMAIN
# Pages project and hostnames: hosting.yaml
export BWS_ACCESS_TOKEN=... BWS_PROJECT_ID=...
export DOMAIN=example.com PULUMI_STACK=prod
setup-cloudflare-hosting
pulumi up
```

Or merge to `main`. `.github/workflows/pulumi-cloudflare.yml` is a thin caller of the edge-dns reusable workflow (preview → **pulumi-prod** → `up`).

## Related

| Path                       | Purpose                                   |
| -------------------------- | ----------------------------------------- |
| `wrangler.toml`            | Pages project name + `app/dist` output    |
| `app/public/_redirects`    | SPA routing                               |
| `.github/workflows/ci.yml` | Build + wrangler deploy                   |
| `setup-cloudflare-hosting` | edge-dns command on PATH |
