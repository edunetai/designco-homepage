# Studio Meridian

Single-page homepage for a fictional design studio. Vanilla HTML/CSS/JS, no build step.

Open `public/index.html` directly in a browser, or serve it with `python3 -m http.server` from `public/`.

## Deploy

The site is deployed to **Cloudflare Workers** (static assets) via GitHub Actions. Any push to `main` — or a manual "Run workflow" from the Actions tab — builds and deploys automatically in seconds.

- **Live site:** https://designco-homepage.diepho.workers.dev/
- Site files live in `public/`, served by the `assets` directory in `wrangler.jsonc`.

### How it works

`.github/workflows/deploy.yml` runs on push to `main`:

1. Checks out the repo and installs wrangler
2. Runs `wrangler deploy`, which uploads `public/` as Worker static assets

### Required secrets

Configure these in **Settings → Secrets and variables → Actions**:

| Secret | Description |
|---|---|
| `CLOUDFLARE_API_TOKEN` | API token with the "Edit Cloudflare Workers" template (dash.cloudflare.com → My Profile → API Tokens) |
| `CLOUDFLARE_ACCOUNT_ID` | 32-character account ID from the Cloudflare dashboard |

### Deploying manually

```sh
npm install -g wrangler
wrangler login        # or set CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID
wrangler deploy
```

### Custom domain

1. Add the domain in the Cloudflare dashboard: **Workers & Pages → designco-homepage → Settings → Domains & Routes → Add**, or if the domain is on Cloudflare DNS, `wrangler` can attach it automatically.
2. If DNS is elsewhere, create a `CNAME` for your hostname pointing at `designco-homepage.diepho.workers.dev`.
3. Cloudflare provisions TLS automatically — usually within minutes.

Note: this project previously used GitHub Pages (disabled); Workers replaced it so deploys are instant and the same pipeline serves future dynamic Worker logic.