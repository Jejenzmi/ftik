import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output untuk deployment Node.js di Hostinger/VPS
  output: "standalone",

  // Konfigurasi domain gambar eksternal
  images: {
    remotePatterns: [
      { protocol: "http",  hostname: "localhost",                port: "5000", pathname: "/uploads/**" },
      { protocol: "https", hostname: "api.ftik.unismu.ac.id",   pathname: "/uploads/**" },
      { protocol: "https", hostname: "ftik.unismu.ac.id",       pathname: "/uploads/**" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "ui-avatars.com" },
    ],
  },

  // HTTP Security Headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-DNS-Prefetch-Control",  value: "on" },
          { key: "X-Content-Type-Options",  value: "nosniff" },
          { key: "X-Frame-Options",         value: "SAMEORIGIN" },
          { key: "Referrer-Policy",         value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy",      value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Lebih ketat untuk admin
        source: "/admin/(.*)",
        headers: [
          { key: "X-Frame-Options",  value: "DENY" },
          { key: "Cache-Control",    value: "no-store, no-cache, must-revalidate" },
        ],
      },
    ];
  },

  // Redirect www ke non-www (opsional — aktifkan jika diperlukan)
  // async redirects() {
  //   return [
  //     { source: "/(.*)", has: [{ type: "host", value: "www.ftik.unismu.ac.id" }], destination: "https://ftik.unismu.ac.id/:path*", permanent: true },
  //   ];
  // },
};

export default nextConfig;
