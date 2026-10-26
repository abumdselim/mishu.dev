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
};

export default nextConfig;
