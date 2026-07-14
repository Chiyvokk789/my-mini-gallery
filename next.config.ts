import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wpsccemcqgklgrkqsfdz.supabase.co",
      },
    ],
  },
};

export default nextConfig;
