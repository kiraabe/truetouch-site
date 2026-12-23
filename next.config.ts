import type { NextConfig } from "next"
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants"

const sharedConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? process.env.VITE_API_BASE_URL ?? "",
  },
  // Static hosting image support
  images: {
    unoptimized: true,
  },

  // Generate folder-based HTML routes (/about/index.html)
  trailingSlash: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default function config(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    const apiProxyTarget = process.env.API_PROXY_TARGET?.trim() || "http://localhost:5000"
    return {
      ...sharedConfig,
      async rewrites() {
        return [{ source: "/api/:path*", destination: `${apiProxyTarget}/api/:path*` }]
      },
    }
  }

  if (phase === PHASE_PRODUCTION_BUILD && !(process.env.NEXT_PUBLIC_API_URL ?? process.env.VITE_API_BASE_URL)?.trim()) {
    throw new Error("NEXT_PUBLIC_API_URL or VITE_API_BASE_URL must be set before building for production.")
  }

  return {
    ...sharedConfig,
    // Static export: the build produces plain HTML in ./out that any static host can serve.
    // All data (blog, testimonials, contact form) is fetched in the browser from the TrueTouch API.
    output: "export",
  }
}
