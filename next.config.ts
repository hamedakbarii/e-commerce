import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "gapgpt.ir" },
      { protocol: "https", hostname: "www.gapgpt.ir" },
      { protocol: "http", hostname: "gapgpt.ir" },
      { protocol: "https", hostname: "apiashop.runasp.net" },
      { protocol: "http", hostname: "apiashop.runasp.net" },
    ],
  },
};

export default nextConfig;
