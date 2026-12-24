import type { BlogSummary, CandidateSummary, Paginated, Testimonial } from "./types"

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || process.env.API_PROXY_TARGET || "http://localhost:5001")
  .trim()
  .replace(/\/+$/, "")

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    })
    return res.ok ? ((await res.json()) as T) : null
  } catch {
    return null
  }
}

/** Homepage content fetched while the page is rendered; null means the client fetches it instead. */
export async function getHomeInitialData() {
  const [candidates, testimonials, blogs] = await Promise.all([
    getJson<Paginated<CandidateSummary>>("/api/candidates?limit=12"),
    getJson<{ data: Testimonial[]; total: number }>("/api/testimonials"),
    getJson<Paginated<BlogSummary>>("/api/blogs/latest?limit=3"),
  ])
  return { candidates, testimonials, blogs }
}
