# Invoice email setup (EmailJS, free plan is enough to start)

When staff weigh the laundry and issue the invoice, the site emails the invoice to the customer
automatically (if they gave an email address). Staff can also re-send from the invoice window.

## 1. Create the email service
1. Sign up at https://www.emailjs.com
2. **Email Services > Add New Service** - connect the Gmail / Outlook / business mailbox invoices should come from.
   Copy the **Service ID**.

## 2. Create the template
**Email Templates > Create New Template**, then set:
- **To Email:** `{{to_email}}`
- **Subject:** `{{subject}}`
- **Content (HTML editor):** `{{{message_html}}}`  (three curly braces - this inserts the invoice layout)
- Optional: set **Reply To** to your business email.
Save and copy the **Template ID**.

## 3. Get the public key
**Account > General** - copy the **Public Key**.
**Account > Security** - add your website address (e.g. https://gioslaundromat.shop) as an allowed origin.

## 4. Add the three values
- Local: copy `.env.example` to `.env` and fill them in.
- GitHub Pages: repo **Settings > Secrets and variables > Actions > Variables**, add
  `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`
  (the workflow already passes them to the build).
- Netlify / Vercel / Cloudflare: add the same three names under Environment variables, then redeploy.

## Notes
- The public key and IDs end up in the website's code. That is normal for EmailJS; the allowed-origins
  setting and your plan's monthly email limit are what protect you.
- Emails are only sent for orders where the customer typed an email address on the booking form.
