# Maintenance mode

Shows visitors "We're updating the website. Please check back soon." while you work, without
taking the site down or pausing hosting.

Files: `public/maintenance.html` (the page) and the maintenance rule in `public/.htaccess`.
Both are copied into `dist` on every build. Works on Apache/LiteSpeed hosting (Hostinger, Domains.co.za).

## Turn it ON (takes seconds, no rebuild)
1. Hostinger > File Manager > `public_html`
2. Click **New file**, name it exactly **`maintenance.on`** (it can be empty). Save.
3. Visit https://gioslaundromat.shop in a private window - you should see the maintenance page.

## Do your maintenance
Upload new files, change things, test. Visitors only see the maintenance page.
To test the real site meanwhile use Hostinger's temporary preview address (hPanel > Websites > Preview),
or put your own IP in the optional line in `.htaccess`.

## Turn it OFF
Delete **`maintenance.on`** from `public_html`. The site is back immediately (press Ctrl+F5 to see it).

## Notes
- It sends a 503 "temporarily unavailable" status, which tells Google it is temporary, so a short
  maintenance will not hurt your search ranking.
- Edit the wording in `public/maintenance.html`, rebuild, and re-upload that file.
- Upload `maintenance.html` and the new `.htaccess` once (a normal build + upload does this) BEFORE
  you first need maintenance mode.
- If you ever see a "500 Internal Server Error" after editing `.htaccess`, restore the previous copy.
