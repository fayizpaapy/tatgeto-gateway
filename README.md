# Tatgeto Gateway (Cloudflare Pages)

This is a separate gateway project. It does not modify `https://tatgeto.pages.dev/`.

## Project layout

- `functions/index.js` — Pages Function for the root route (`/`)
- `public/index.html` — fallback asset if the Function is not invoked

## Deploy with Cloudflare Pages + Git

1. Create a new GitHub repository, for example `tatgeto-gateway`.
2. Upload these files while preserving the folder structure.
3. In Cloudflare Dashboard, open **Workers & Pages → Create → Pages → Connect to Git**.
4. Select the repository.
5. Set:
   - Framework preset: **None**
   - Build command: leave blank
   - Build output directory: `public`
6. Deploy.

## Configure environment variables

In the new Pages project, open **Settings → Variables and Secrets** (or **Settings → Environment variables**, depending on dashboard layout) and add these variables for Production:

- `DESTINATION_URL` = `https://tatgeto.pages.dev/`
- `ALLOWED_COUNTRY` = `US`

Save and trigger a new deployment if Cloudflare asks.

`ALLOWED_COUNTRY=US` blocks requests whose Cloudflare country code is not US (including unknown country `XX`). For testing from outside the US, temporarily set it to `ALL`, test, then restore `US`.

## Test

From a US network, open:

`https://YOUR-PROJECT-NAME.pages.dev/?utm_source=tiktok&ttclid=TEST123`

Expected: HTTP 302 to `https://tatgeto.pages.dev/` with `utm_source=tiktok&ttclid=TEST123` retained.

From a non-US network, expected: HTTP 403.

To inspect the response without following the redirect:

```bash
curl -I "https://YOUR-PROJECT-NAME.pages.dev/?utm_source=tiktok&ttclid=TEST123"
```

## Important limitations

- Server-side requests cannot reliably identify every click farm, emulator, residential proxy, VPN, or scripted browser.
- This starter blocks only explicit browser automation user-agent tokens. User-Agent strings can be spoofed.
- It does not use CAPTCHA, JavaScript challenges, browser fingerprinting, or collect/store visitor IP addresses.
- Do not treat VPN/proxy detection alone as proof of fraud. It can block legitimate users.
- A strict US-only rule can prevent TikTok reviewers, link-preview systems, or monitoring services outside the US from reaching the landing page. Verify ad review access and TikTok's destination requirements before running campaigns. Do not serve reviewers different content.
- Cloudflare Pages Functions consume Workers/Functions request quota. Workers Free currently has a 100,000 requests/day account limit; monitor usage as traffic scales.
