// Tiny fetch wrapper for the TrueTouch backend.

const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL ?? process.env.VITE_API_BASE_URL ?? "").trim().replace(/\/+$/, "")
const BASE_URL = configuredApiUrl.endsWith("/api") ? configuredApiUrl.slice(0, -4) : configuredApiUrl

export class ApiError extends Error {
  status: number
  /** Field-level messages from the backend's validation (HTTP 400). */
  details: string[]

  constructor(message: string, status: number, details: string[] = []) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.details = details
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown
  timeoutMs?: number
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!BASE_URL && process.env.NODE_ENV !== "production") {
    console.warn("[api] No API URL is set; requests go to this site's own origin.")
  }

  const { body, timeoutMs = 15000, headers, ...init } = options
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })

    let payload: unknown = null
    try {
      payload = await res.json()
    } catch {
      /* empty or non-JSON body */
    }

    if (!res.ok) {
      const p = (payload ?? {}) as { error?: string; details?: unknown }
      throw new ApiError(
        p.error || `Request failed (${res.status})`,
        res.status,
        Array.isArray(p.details) ? p.details.map(String) : []
      )
    }
    return payload as T
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("The server took too long to respond.", 408)
    }
    throw new ApiError("Could not reach the server. Please try again.", 0)
  } finally {
    clearTimeout(timer)
  }
}
