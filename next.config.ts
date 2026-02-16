import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fix Leaflet SSR issues
  serverExternalPackages: ["leaflet"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.placeholder.com",
      },
    ],
  },
};

export default nextConfig;
