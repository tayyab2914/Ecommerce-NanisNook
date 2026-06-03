import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';

const host = process.env.SMTP_HOST;
const port = Number(process.env.SMTP_PORT ?? 587);
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const from = process.env.SMTP_FROM ?? 'Shop <no-reply@example.com>';

let transporter: Transporter | null = null;

export function isEmailConfigured(): boolean {
  return Boolean(host && user && pass);
}

function getTransporter(): Transporter | null {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // SSL on 465, STARTTLS otherwise
      auth: { user, pass },
      // Fail fast instead of hanging on the OS-level connect timeout (~21s+)
      // when the host is unreachable (e.g. the network blocks SMTP port 587).
      connectionTimeout: 7_000,
      greetingTimeout: 5_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

export interface MailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Sends an email. If SMTP isn't configured, it logs a warning and returns false
 * instead of throwing — so signup / checkout never break when email is unset.
 */
export async function sendMail(input: MailInput): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.warn(
      `[email] SMTP not configured — skipping "${input.subject}" to ${input.to}`,
    );
    return false;
  }
  try {
    await t.sendMail({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    return true;
  } catch (e) {
    console.error('[email] send failed:', e);
    return false;
  }
}
