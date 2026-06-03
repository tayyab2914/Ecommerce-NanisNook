import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Prefer AVIF (≈20% smaller than WebP), fall back to WebP, then the original.
    formats: ["image/avif", "image/webp"],
    // Supabase upload URLs are immutable per file, so optimized variants can be
    // cached aggressively — fewer re-optimizations, lower egress/CPU.
    minimumCacheTTL: 2678400, // 31 days
    // Required in Next 16; 75 is the only quality used across the app.
    qualities: [75],
  },
};

export default nextConfig;
