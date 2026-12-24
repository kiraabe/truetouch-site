"use client"

import { useState } from "react"
import { apiUrl } from "@/lib/api/client"

const PLACEHOLDER_SRC = "/images/image-placeholder.svg"

type Stage = "direct" | "proxy" | "failed"

export function DbImage({
  src,
  alt = "",
  className,
  loading = "lazy",
}: {
  src: string | null | undefined
  alt?: string
  className?: string
  loading?: "lazy" | "eager"
}) {
  const [state, setState] = useState<{ src: string; stage: Stage } | null>(null)
  const stage: Stage = state && state.src === src ? state.stage : "direct"

  const resolved =
    !src || stage === "failed"
      ? PLACEHOLDER_SRC
      : stage === "direct"
        ? src
        : apiUrl(`/api/proxy-file?url=${encodeURIComponent(src)}`)

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => {
        if (!src) return
        setState({ src, stage: stage === "direct" ? "proxy" : "failed" })
      }}
    />
  )
}
