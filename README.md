# Studio Meridian

Single-page homepage for a fictional design studio. Vanilla HTML/CSS/JS, no build step.

Open `index.html` directly in a browser, or serve with `python3 -m http.server`.

## Deploy

The site is published with **GitHub Pages** from the `main` branch (root path). Any push to `main` redeploys automatically within a minute or so.

- **Live site:** https://edunetai.github.io/designco-homepage/
- HTTPS is enforced.

### Custom domain

1. **Tell GitHub the domain** (from the repo root, requires `gh` auth with `repo` scope):

   ```sh
   gh api repos/edunetai/designco-homepage/pages -X POST \
     -f cname=studiomeridian.com
   ```

   This commits a `CNAME` file and registers the domain with Pages.

2. **Point DNS at GitHub Pages** (at your registrar / DNS provider):

   | Record | Name | Value |
   |---|---|---|
   | A | `@` (apex) | `185.199.108.153` |
   | A | `@` (apex) | `185.199.109.153` |
   | A | `@` (apex) | `185.199.110.153` |
   | A | `@` (apex) | `185.199.111.153` |
   | CNAME | `www` | `edunetai.github.io` |

   (Use ALIAS/ANAME instead of A records if your provider supports it.)

3. **Wait for DNS + TLS.** GitHub issues a Let's Encrypt certificate once DNS verifies — minutes to a few hours. Then check **Settings → Pages** until it shows the domain as active, and enable *Enforce HTTPS* (usually automatic).

Note: Pages on private repos requires a paid plan; this repo is public for that reason.
