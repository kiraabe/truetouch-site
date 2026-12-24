"use client"

import { useState } from "react"

const PLACEHOLDER_SRC = "/images/image-placeholder.svg"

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
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const resolved = src && src !== failedSrc ? src : PLACEHOLDER_SRC

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        if (src) setFailedSrc(src)
      }}
    />
  )
}
