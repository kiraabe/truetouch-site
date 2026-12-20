import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Static export: the build produces plain HTML in ./out that any static host can serve.
  // All data (blog, testimonials, contact form) is fetched in the browser from the TrueTouch API.
  output: "export",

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

export default nextConfig
