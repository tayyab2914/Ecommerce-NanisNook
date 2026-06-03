/**
 * Central brand configuration for Nani's Nook.
 *
 * This is the one place to edit brand-level details (name, contact channels,
 * logo). Components import from here so a single change propagates site-wide.
 */
export const BRAND = {
  name: "Nani's Nook",
  tagline: 'Handmade with love',
  description:
    'Curated baby girl outfits, handmade with love — premium quality, nationwide delivery across Pakistan.',

  /**
   * Header logo image (lives in `/public`). Replaces the script wordmark.
   * Set to `null` to fall back to the text wordmark in the brand script font.
   */
  logo: null as string | null,

  /**
   * Homepage hero background (lives in `/public`). A lifestyle / product photo
   * shown behind the hero copy. Set to `null` for the pastel gradient hero.
   */
  heroImage: '/hero2.jpg' as string | null,

  /**
   * WhatsApp is the primary ordering channel. Use international format with the
   * country code and NO leading "+" or spaces, e.g. 92 300 1234567 -> "923001234567".
   * TODO: replace the placeholder below with the real Nani's Nook number.
   */
  whatsapp: '923157120005',

  /** Social links — replace "#" with the real profile URLs when available. */
  instagram: 'https://www.instagram.com/shopatnanisnook/',
  facebook: 'https://www.facebook.com/profile.php?id=61576228775981',
} as const;

/** Build a pre-filled WhatsApp "click to chat" link. */
export function whatsappLink(
  message = `Hi ${BRAND.name}! I'd like to place an order.`,
): string {
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(message)}`;
}
