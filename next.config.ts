import type { NextConfig } from "next"

// The API is called server-side only, and pictures from object storage are the only
// cross-origin resource the browser loads, so the policy can stay tight. Scripts need
// 'unsafe-inline' for Next's and the theme's inline bootstrap (nonces would make every
// page render dynamically); development also needs eval and the reload socket.
const isDev = process.env.NODE_ENV === "development"
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https:${isDev ? " http:" : ""}`,
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
]

// Every production build on Vercel is a release: the version is the UTC build date, and the
// commit tells two builds on the same day apart. Anything else shows as "dev".
const isRelease = process.env.VERCEL_ENV === "production"
const appVersion = isRelease ? new Date().toISOString().slice(0, 10).replaceAll("-", ".") : "dev"

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The Dockerfile asks for a self-contained server; Vercel builds the usual way.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  env: {
    NEXT_PUBLIC_APP_VERSION: appVersion,
    NEXT_PUBLIC_GIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
  // Every CRM page is per-user and rendered at request time, so we use the
  // classic dynamic rendering model instead of Cache Components.
  experimental: {
    // Uploads go through Server Actions; the API accepts up to 5 MB per file, and an
    // assistant message can carry 3 files (plus multipart overhead).
    serverActions: { bodySizeLimit: "16mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
