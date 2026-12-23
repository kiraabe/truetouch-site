import { apiFetch } from "./client"
import type {
  BlogPost,
  BlogSummary,
  CandidateProfile,
  CandidateSummary,
  ContactPayload,
  ContactResponse,
  Paginated,
  Testimonial,
} from "./types"

export { ApiError } from "./client"
export * from "./types"

export const getBlogs = (params: { limit?: number; offset?: number } = {}) => {
  const q = new URLSearchParams()
  if (params.limit) q.set("limit", String(params.limit))
  if (params.offset) q.set("offset", String(params.offset))
  const qs = q.toString()
  return apiFetch<Paginated<BlogSummary>>(`/api/blogs${qs ? `?${qs}` : ""}`)
}

export const getLatestBlogs = (limit = 3) =>
  apiFetch<Paginated<BlogSummary>>(`/api/blogs/latest?limit=${limit}`)

/** Accepts the post's slug or its UUID. */
export const getBlog = (idOrSlug: string) =>
  apiFetch<BlogPost>(`/api/blogs/${encodeURIComponent(idOrSlug)}`)

export const getTestimonials = () =>
  apiFetch<{ data: Testimonial[]; total: number }>("/api/testimonials")

export const submitContact = (payload: ContactPayload) =>
  apiFetch<ContactResponse>("/api/contact-us", { method: "POST", body: payload })

export const getCandidates = (params: { limit?: number } = {}) =>
  apiFetch<Paginated<CandidateSummary>>(`/api/candidates${params.limit ? `?limit=${params.limit}` : ""}`)

export const getCandidate = (id: string) =>
  apiFetch<CandidateProfile>(`/api/candidates/${encodeURIComponent(id)}`)
