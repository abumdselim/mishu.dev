import type { NextConfig } from "next";

// CF_EXPORT=1 -> static export for Cloudflare Pages (wrangler pages deploy out/)
const isStaticExport = process.env.CF_EXPORT === "1";

const nextConfig: NextConfig = {
  output: isStaticExport ? "export" : "standalone",
  images: isStaticExport ? { unoptimized: true } : undefined,
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  /* Defeat every cache layer (iOS Safari, preview proxies) in live/dev mode:
     the origin always ships fresh HTML + assets, nothing may be stored. */
  ...(isStaticExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "no-store, no-cache, must-revalidate, max-age=0",
                },
                { key: "Pragma", value: "no-cache" },
                { key: "Expires", value: "0" },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
