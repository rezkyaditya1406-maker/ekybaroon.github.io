/** @type {import('next').NextConfig} */
const noCacheHeaders = [
  { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0" },
  { key: "Pragma", value: "no-cache" },
  { key: "Expires", value: "0" },
];

const nextConfig = {
  images: { unoptimized: true },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/portfolio/index.html" },
      ],
    };
  },
  async headers() {
    return [
      { source: "/", headers: noCacheHeaders },
      { source: "/portfolio/:path*", headers: noCacheHeaders },
    ];
  },
};

export default nextConfig;
