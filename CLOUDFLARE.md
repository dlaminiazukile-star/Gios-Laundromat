# Hosting on Cloudflare Workers

- `wrangler.jsonc` - the website (Worker name: gios-laundromat)
- `redirect/` - sends www and the misspelled domain to https://gioslaundromat.shop (Worker name: gios-laundromat-redirect)
- `.env.production` - public Supabase settings used by the build. Never put passwords or the service_role key in it.

## Cloudflare build settings (Workers & Pages > Create > connect GitHub)
- Worker name: `gios-laundromat`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

The redirect is its own Worker, connected to the same repo:
- Worker name: `gios-laundromat-redirect`
- Root directory: `redirect`, no build command, deploy command `npx wrangler deploy`

Do not deploy both from one build: Cloudflare forces the connected Worker's name, so the redirect would overwrite the website.

## Custom domains, added only after testing the workers.dev address
- gios-laundromat: gioslaundromat.shop
- gios-laundromat-redirect: www.gioslaundromat.shop, gioslaudromat.shop, www.gioslaudromat.shop

## Notes
- `public/.htaccess` and the maintenance switch in MAINTENANCE.md only work on Hostinger.
- Invoice emails stay off until the three real EmailJS values are added (see EMAIL_SETUP.md).
