# Compliance checklist for Gio's Laundromat (South Africa)

I'm not a lawyer. This summarises what South African sources say a small online business
should do, and what is already built into the site. Have an attorney check the Terms and Privacy Policy.

## Already done in the website
- HTTPS enforced, security headers set (.htaccess).
- Privacy Policy (footer + `#privacy`) and Terms of Service & Business Information (footer + `#terms`).
- Required tick box (Terms + Privacy Policy) on the booking and membership forms. The time you accepted is saved.
- OPTIONAL marketing consent tick box (separate, unticked by default) with the time saved, on both forms.
- No tracking cookies, no analytics. So no cookie banner is needed right now (add one if you add Google Analytics / Meta Pixel).
- Fake reviews and invented claims removed; the Reviews section only shows real reviews you add.
- Orders are only visible to the signed-in admin (Supabase row level security).

## You still need to do (outside the website)
1. **Register your Information Officer** with the Information Regulator (POPIA). It is free and online
   (eServices portal at inforegulator.org.za). If you are the owner, you are the Information Officer by default.
   Then put the name in `informationOfficer` in `src/data/servicesData.ts` so it shows in the Privacy Policy.
2. **Publish a PAIA manual** (Promotion of Access to Information Act). Sources say every business needs one; small private
   bodies have a simple template on the Information Regulator's site. Add a link in the footer when you have it.
3. **Fill in your business details** in `src/data/servicesData.ts`: `registrationNumber` (if registered), `vatNumber` (if VAT
   registered). They then appear automatically in the Terms (ECTA section 43 disclosures).
4. **Business email**: when you have it, put it in `privacyEmail` and `email`.
5. **Marketing**: if you actually send marketing messages (WhatsApp/SMS/email), South Africa's 2026 Consumer Protection Act
   amendment regulations say direct marketers must register on the National Consumer Commission's opt-out registry, and every
   marketing message must show your name, contact details and address. Only message people who ticked the box, honour opt-outs,
   and keep the record (the tick time is saved with each order). Check the latest rules before you start.
6. **Keep a data-breach plan**: know who to tell (the Information Regulator and the people affected) if customer data leaks.
7. **Google**: set up a free Google Business Profile with the same name, address and phone as the website, and submit
   `sitemap.xml` in Google Search Console. Google Search Essentials basics are: HTTPS, don't block Googlebot, original helpful content, no spam,
   mobile friendly. Don't use fake reviews or fake photos.
8. **Photos**: use your own photos or properly licensed ones. Don't use other businesses' pictures or logos.

## What South African law says (short version)
- **POPIA**: applies to every business that handles personal information. Needs a privacy notice, an Information Officer
  registered with the Regulator, security safeguards, and consent for electronic marketing (opt-in, with an easy opt-out).
- **ECTA s43**: a business selling online must show its legal name and status, registration number, physical address, contact details,
  a description of the services, the full price (including delivery), payment terms, and its cancellation/returns terms. If missing,
  the customer may cancel within 14 days. ECTA also gives a 7-day cooling-off right for many online purchases.
- **Consumer Protection Act**: plain-language terms, no unfair terms, honest advertising (no fake reviews or invented statistics).
