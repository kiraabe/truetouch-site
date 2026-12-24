"use client"

import * as React from "react"

interface ApiState<T> {
  data: T | null
  error: Error | null
  loading: boolean
}

/**
 * Runs `fetcher` in the browser once on mount (and again whenever `deps` change).
 * Everything here is client-side because the site is a static export.
 */
export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList = [],
  initial: T | null = null
): ApiState<T> {
  const [state, setState] = React.useState<ApiState<T>>({ data: initial, error: null, loading: initial === null })

  React.useEffect(() => {
    let cancelled = false
    fetcher().then(
      (data) => { if (!cancelled) setState({ data, error: null, loading: false }) },
      (error: unknown) => {
        if (!cancelled) setState({ data: null, error: error instanceof Error ? error : new Error(String(error)), loading: false })
      }
    )
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
