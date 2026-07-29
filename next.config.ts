import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Katalog projektu jako korzeń — inaczej Next wykrywa lockfile z katalogu
  // domowego i ostrzega o niejednoznacznym workspace.
  turbopack: { root: path.resolve(".") },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "platform-lookaside.fbsbx.com" },
      { protocol: "https", hostname: "graph.facebook.com" },
    ],
  },
};

export default nextConfig;
