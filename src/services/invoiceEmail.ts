import { LaundryOrder } from '../types';
import { BUSINESS_INFO } from '../data/servicesData';
import { formatItemQty } from '../utils/format';

/**
 * Invoice email "agent".
 *
 * Sends the customer their tax invoice by email through EmailJS (https://www.emailjs.com), which works from a
 * static website with no server of our own. Configure the three values below in a .env file / host settings
 * (see EMAIL_SETUP.md). EmailJS public keys are designed to be public - lock them to your domain in the
 * EmailJS dashboard (Account > Security > allowed origins).
 */
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

export interface InvoiceEmailResult {
  ok: boolean;
  reason?: 'no-email' | 'not-configured' | 'invalid-email' | 'failed';
  message: string;
}

export const isInvoiceEmailConfigured = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const buildInvoiceHtml = (order: LaundryOrder): string => {
  const isEft = order.paymentMethod === 'EFT Bank Transfer' || order.paymentMethod === 'EFT';
  const isCash = order.paymentMethod === 'Cash on Delivery';

  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">${esc(i.serviceName)}<br><span style="color:#64748b;font-size:12px;">${esc(formatItemQty(i))}</span></td>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;white-space:nowrap;">R${esc(i.total)}</td>
      </tr>`
    )
    .join('');

  const line = (label: string, value: string) =>
    `<tr><td style="padding:3px 0;color:#475569;">${label}</td><td style="padding:3px 0;text-align:right;">${value}</td></tr>`;

  const payment = isEft
    ? `<p style="margin:16px 0 4px;font-weight:bold;">EFT payment details</p>
       <p style="margin:0;color:#334155;">Bank: FNB<br>Account holder: Gio’s Laundromat<br>Account type: Gold Business Account<br>Account number: 63111341466<br>Reference: <strong>${esc(order.id)}</strong></p>
       <p style="margin:8px 0 0;color:#64748b;font-size:12px;">Please send your proof of payment once the transfer is made.</p>`
    : isCash
    ? `<p style="margin:16px 0 0;color:#334155;"><strong>Payment method:</strong> Cash on delivery (outstanding)</p>`
    : `<p style="margin:16px 0 0;color:#334155;"><strong>Payment method:</strong> ${esc(order.paymentMethod || 'Card machine on delivery')} (due on delivery)</p>`;

  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;">
    <h2 style="margin:0 0 4px;color:#0369a1;">Gio’s Laundromat</h2>
    <p style="margin:0 0 16px;color:#64748b;font-size:13px;">Official tax invoice #${esc(order.id)}</p>
    <p>Hi ${esc(order.customerName)},</p>
    <p>Your laundry has been collected${order.weighedWeightKg ? ` and weighed (${esc(order.weighedWeightKg)} kg)` : ''}. Here is your invoice.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">${rows}</table>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px;">
      ${line('Subtotal', `R${esc(order.subtotal)}`)}
      ${order.expressFee > 0 ? line('Express service', `R${esc(order.expressFee)}`) : ''}
      ${line('Pickup &amp; delivery', order.deliveryFee === 0 ? 'FREE' : `R${esc(order.deliveryFee)}`)}
      <tr><td style="padding:10px 0 0;font-weight:bold;font-size:16px;">Total</td><td style="padding:10px 0 0;text-align:right;font-weight:bold;font-size:16px;">R${esc(order.total)}</td></tr>
    </table>
    ${payment}
    <p style="margin:24px 0 0;color:#64748b;font-size:12px;">Questions? WhatsApp ${esc(BUSINESS_INFO.phone)} or reply to this email.<br>${esc(BUSINESS_INFO.address)}</p>
  </div>`;
};

/** Emails the invoice for an order to the customer. Never throws. */
export const sendInvoiceEmail = async (order: LaundryOrder): Promise<InvoiceEmailResult> => {
  const to = (order.email || '').trim();
  if (!to) return { ok: false, reason: 'no-email', message: 'This customer did not give an email address.' };
  if (!EMAIL_RE.test(to)) return { ok: false, reason: 'invalid-email', message: `"${to}" is not a valid email address.` };
  if (!isInvoiceEmailConfigured)
    return { ok: false, reason: 'not-configured', message: 'Invoice email is not set up yet (see EMAIL_SETUP.md).' };

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: {
          to_email: to,
          to_name: order.customerName,
          subject: `Your Gio’s Laundromat invoice #${order.id} – R${order.total}`,
          order_id: order.id,
          total: `R${order.total}`,
          message_html: buildInvoiceHtml(order),
        },
      }),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 160);
      return { ok: false, reason: 'failed', message: `Email service refused the request (${res.status}). ${detail}` };
    }
    return { ok: true, message: '' };
  } catch {
    return { ok: false, reason: 'failed', message: 'Could not reach the email service. Check the internet connection.' };
  }
};
