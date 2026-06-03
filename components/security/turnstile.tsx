'use client';

import Script from 'next/script';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Cloudflare Turnstile widget. Renders nothing when no site key is configured,
 * so forms keep working out of the box. When present, it injects a hidden
 * `cf-turnstile-response` field into the surrounding form for server validation.
 */
export function Turnstile() {
  if (!SITE_KEY) return null;
  return (
    <div className="min-h-[65px]">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
      />
      <div className="cf-turnstile" data-sitekey={SITE_KEY} data-theme="light" />
    </div>
  );
}
