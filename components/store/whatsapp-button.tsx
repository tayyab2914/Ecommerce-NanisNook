import { whatsappLink } from '@/lib/brand';
import { WhatsappIcon } from './brand-icons';

/**
 * Persistent floating WhatsApp button — WhatsApp is the primary ordering
 * channel, so it stays one tap away on every storefront page.
 *
 * Sits at the bottom-right above the mobile sticky add-to-cart bar (`bottom-20`
 * on mobile, `bottom-6` on desktop). The back-to-top button stacks above it.
 */
export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe5d] sm:bottom-6"
    >
      <WhatsappIcon className="h-6 w-6" />
    </a>
  );
}
