const isExport = process.env.TAURI_BUILD === "true" || process.env.NEXT_EXPORT === "true";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: isExport ? "export" : undefined,
  experimental: {
    cpus: 1,
    workerThreads: false,
  },
  images: {
    unoptimized: true,
  },
  trailingSlash: isExport ? true : false,
  ...(isExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                {
                  key: "Referrer-Policy",
                  value: "strict-origin-when-cross-origin",
                },
              ],
            },
          ];
        },
        ...(process.env.VERCEL
          ? {}
          : {
              async rewrites() {
                return {
                  // Only proxy legacy /api/v1/* endpoints locally so Next.js /api/auth/* and DB routes are never hijacked.
                  fallback: [
                    {
                      source: "/api/v1/:path*",
                      destination: "http://127.0.0.1:8000/api/v1/:path*",
                    },
                  ],
                };
              },
            }),
      }),
};

export default nextConfig;
