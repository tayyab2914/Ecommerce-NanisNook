import 'server-only';
import type { OrderStatus } from '@prisma/client';
import { sendMail } from './mailer';
import { getSettings } from '@/lib/data/settings';

export { isEmailConfigured } from './mailer';

const APP_URL = process.env.APP_URL ?? 'http://localhost:3000';
const FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

async function storeName(): Promise<string> {
  try {
    return (await getSettings()).storeName || 'Shop';
  } catch {
    return 'Shop';
  }
}

/** Responsive, table-based transactional email shell (renders well in Gmail/Outlook/Apple Mail). */
function shell(
  store: string,
  title: string,
  bodyHtml: string,
  preheader?: string,
): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#f4f4f5;">${preheader}</div>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;">
  <tr>
    <td align="center" style="padding:32px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e7e7e9;border-radius:14px;overflow:hidden;font-family:${FONT};">
        <tr>
          <td style="background:#0a0a0a;padding:22px 32px;">
            <span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:4px;text-transform:uppercase;">${store}</span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#0a0a0a;font-weight:600;">${title}</h1>
            <div style="font-size:15px;line-height:1.6;color:#3f3f46;">${bodyHtml}</div>
          </td>
        </tr>
        <tr>
          <td style="background:#fafafa;border-top:1px solid #eeeeee;padding:18px 32px;">
            <p style="margin:0;font-size:12px;line-height:1.6;color:#a1a1aa;">© ${store} · This is a transactional message about your account or order.</p>
          </td>
        </tr>
      </table>
      <p style="max-width:560px;margin:14px auto 0;font-size:11px;line-height:1.5;color:#b4b4bb;font-family:${FONT};">
        You received this email because you have an account or placed an order with ${store}.
      </p>
    </td>
  </tr>
</table>
</body>
</html>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0;"><tr>
    <td style="border-radius:8px;background:#0a0a0a;">
      <a href="${href}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;font-family:${FONT};">${label}</a>
    </td></tr></table>`;
}

function muted(text: string): string {
  return `<p style="margin:8px 0 0;font-size:12px;line-height:1.5;color:#a1a1aa;word-break:break-all;">${text}</p>`;
}

export interface OrderEmailLine {
  name: string;
  quantity: number;
  lineTotal: string;
}

function itemsTable(lines: OrderEmailLine[], total: string): string {
  const rows = lines
    .map(
      (l) =>
        `<tr>
          <td style="padding:9px 0;border-bottom:1px solid #f0f0f0;color:#3f3f46;font-size:14px;">${l.name} &times; ${l.quantity}</td>
          <td style="padding:9px 0;border-bottom:1px solid #f0f0f0;text-align:right;color:#0a0a0a;font-size:14px;white-space:nowrap;">${l.lineTotal}</td>
        </tr>`,
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;border-collapse:collapse;">
    ${rows}
    <tr>
      <td style="padding:14px 0 0;font-weight:700;color:#0a0a0a;font-size:15px;">Total</td>
      <td style="padding:14px 0 0;text-align:right;font-weight:700;color:#0a0a0a;font-size:15px;">${total}</td>
    </tr>
  </table>`;
}

export async function sendVerificationEmail(to: string, token: string) {
  const store = await storeName();
  const url = `${APP_URL}/account/verify?token=${token}`;
  return sendMail({
    to,
    subject: `Verify your email · ${store}`,
    html: shell(
      store,
      'Confirm your email address',
      `<p style="margin:0;">Welcome to ${store}! Please confirm your email address to finish setting up your account.</p>
       ${button(url, 'Verify email')}
       ${muted(`Or paste this link into your browser: ${url}`)}`,
      'Confirm your email address to finish setting up your account.',
    ),
    text: `Verify your email for ${store}: ${url}`,
  });
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const store = await storeName();
  const url = `${APP_URL}/account/reset?token=${token}`;
  return sendMail({
    to,
    subject: `Reset your password · ${store}`,
    html: shell(
      store,
      'Reset your password',
      `<p style="margin:0;">We received a request to reset the password for your ${store} account.</p>
       ${button(url, 'Reset password')}
       ${muted("If you didn't request this, you can safely ignore this email. This link expires in 1 hour.")}`,
      'Reset your password.',
    ),
    text: `Reset your password for ${store}: ${url}`,
  });
}

export async function sendOrderConfirmationEmail(
  to: string,
  params: { orderNumber: string; lines: OrderEmailLine[]; total: string },
) {
  const store = await storeName();
  const url = `${APP_URL}/order/${params.orderNumber}`;
  return sendMail({
    to,
    subject: `Order ${params.orderNumber} confirmed · ${store}`,
    html: shell(
      store,
      'Thank you for your order!',
      `<p style="margin:0;">Your order <strong>${params.orderNumber}</strong> has been placed. You'll pay with cash on delivery.</p>
       ${itemsTable(params.lines, params.total)}
       ${button(url, 'View your order')}`,
      `Your order ${params.orderNumber} is confirmed.`,
    ),
    text: `Order ${params.orderNumber} confirmed. Total ${params.total}. ${url}`,
  });
}

/** Internal notification sent to the store's admin recipients for each new order. */
export async function sendNewOrderEmail(
  to: string[],
  params: {
    orderId: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    phone: string | null;
    lines: OrderEmailLine[];
    total: string;
  },
) {
  if (to.length === 0) return false;
  const store = await storeName();
  const url = `${APP_URL}/admin/orders/${params.orderId}`;
  const customer = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 0;font-size:14px;color:#3f3f46;">
      <tr><td style="padding:2px 0;color:#a1a1aa;width:90px;">Customer</td><td style="padding:2px 0;">${params.customerName || '—'}</td></tr>
      <tr><td style="padding:2px 0;color:#a1a1aa;">Email</td><td style="padding:2px 0;">${params.customerEmail}</td></tr>
      ${params.phone ? `<tr><td style="padding:2px 0;color:#a1a1aa;">Phone</td><td style="padding:2px 0;">${params.phone}</td></tr>` : ''}
    </table>`;
  return sendMail({
    to: to.join(', '),
    subject: `🛒 New order ${params.orderNumber} · ${store}`,
    html: shell(
      store,
      `New order received — ${params.orderNumber}`,
      `<p style="margin:0;">A new order has just been placed (cash on delivery).</p>
       ${customer}
       ${itemsTable(params.lines, params.total)}
       ${button(url, 'Open in admin')}`,
      `New order ${params.orderNumber} — ${params.total}.`,
    ),
    text: `New order ${params.orderNumber} from ${params.customerName} (${params.customerEmail}). Total ${params.total}. ${url}`,
  });
}

/** Contact-form message forwarded to the store's admin recipients. */
export async function sendContactEmail(
  to: string[],
  params: { name: string; email: string; message: string },
) {
  if (to.length === 0) return false;
  const store = await storeName();
  const body = params.message.replace(/\n/g, '<br/>');
  return sendMail({
    to: to.join(', '),
    subject: `Contact form: ${params.name} · ${store}`,
    html: shell(
      store,
      'New contact message',
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;font-size:14px;color:#3f3f46;">
         <tr><td style="padding:2px 0;color:#a1a1aa;width:70px;">From</td><td style="padding:2px 0;">${params.name}</td></tr>
         <tr><td style="padding:2px 0;color:#a1a1aa;">Email</td><td style="padding:2px 0;">${params.email}</td></tr>
       </table>
       <div style="margin-top:12px;padding:14px 16px;background:#fafafa;border:1px solid #eee;border-radius:8px;font-size:14px;line-height:1.6;color:#0a0a0a;">${body}</div>`,
      `New message from ${params.name}.`,
    ),
    text: `Contact from ${params.name} (${params.email}):\n\n${params.message}`,
  });
}

const STATUS_COPY: Partial<
  Record<OrderStatus, { subject: string; heading: string; body: string }>
> = {
  SHIPPED: {
    subject: 'Your order has shipped',
    heading: 'Your order is on its way',
    body: 'Good news — your order has shipped.',
  },
  DELIVERED: {
    subject: 'Your order was delivered',
    heading: 'Your order was delivered',
    body: 'Your order has been delivered. We hope you love it!',
  },
  COMPLETED: {
    subject: 'Your order is complete',
    heading: 'Order complete',
    body: 'Your order is now complete. Thank you for shopping with us!',
  },
  CANCELLED: {
    subject: 'Your order was cancelled',
    heading: 'Order cancelled',
    body: 'Your order has been cancelled. If this is unexpected, please contact us.',
  },
  REFUNDED: {
    subject: 'Your order was refunded',
    heading: 'Order refunded',
    body: 'Your order has been refunded.',
  },
};

export async function sendOrderStatusEmail(
  to: string,
  params: {
    orderNumber: string;
    status: OrderStatus;
    carrier?: string | null;
    trackingNumber?: string | null;
  },
) {
  const copy = STATUS_COPY[params.status];
  if (!copy) return Promise.resolve(false); // no email for PENDING

  const store = await storeName();
  const url = `${APP_URL}/order/${params.orderNumber}`;
  const tracking =
    params.status === 'SHIPPED' && params.trackingNumber
      ? `<div style="margin-top:12px;padding:14px 16px;background:#fafafa;border:1px solid #eee;border-radius:8px;font-size:14px;color:#3f3f46;">
           Carrier: <strong>${params.carrier ?? '—'}</strong><br/>Tracking number: <strong>${params.trackingNumber}</strong>
         </div>`
      : '';

  return sendMail({
    to,
    subject: `${copy.subject} — ${params.orderNumber} · ${store}`,
    html: shell(
      store,
      copy.heading,
      `<p style="margin:0;">Order <strong>${params.orderNumber}</strong>: ${copy.body}</p>
       ${tracking}
       ${button(url, 'View your order')}`,
      copy.subject,
    ),
    text: `${copy.subject} — order ${params.orderNumber}. ${url}`,
  });
}
