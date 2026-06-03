import 'server-only';

const SECRET = process.env.TURNSTILE_SECRET_KEY;
const VERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function isCaptchaEnabled(): boolean {
  return Boolean(SECRET);
}

/**
 * Verifies a Cloudflare Turnstile token. When no secret key is configured the
 * check is a no-op (returns true) so the app works out of the box; once a key
 * is set, an invalid/missing token fails closed.
 */
export async function verifyCaptcha(
  token: string | null | undefined,
): Promise<boolean> {
  if (!SECRET) return true; // CAPTCHA disabled
  if (!token) return false;
  try {
    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: SECRET, response: token }),
      cache: 'no-store',
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false; // fail closed when verification can't complete
  }
}

/** Reads the Turnstile token field that the widget injects into the form. */
export function captchaToken(formData: FormData): string | null {
  const v = formData.get('cf-turnstile-response');
  return typeof v === 'string' ? v : null;
}
