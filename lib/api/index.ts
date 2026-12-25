import { apiFetch } from "./client"
import type { Locale } from "@/lib/localization"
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

const withLocale = (path: string, locale?: Locale) =>
  locale === "AR" ? `${path}${path.includes("?") ? "&" : "?"}lang=ar` : path

export const getBlogs = (params: { limit?: number; offset?: number; tag?: string } = {}, locale?: Locale) => {
  const q = new URLSearchParams()
  if (params.limit) q.set("limit", String(params.limit))
  if (params.offset) q.set("offset", String(params.offset))
  if (params.tag) q.set("tag", params.tag)
  const qs = q.toString()
  return apiFetch<Paginated<BlogSummary>>(withLocale(`/api/blogs${qs ? `?${qs}` : ""}`, locale))
}

export const getBlogTags = (locale?: Locale) => apiFetch<string[]>(withLocale("/api/blogs/tags", locale))

export const getLatestBlogs = (limit = 3, locale?: Locale) =>
  apiFetch<Paginated<BlogSummary>>(withLocale(`/api/blogs/latest?limit=${limit}`, locale))

/** Accepts the post's slug or its UUID. */
export const getBlog = (idOrSlug: string, locale?: Locale) =>
  apiFetch<BlogPost>(withLocale(`/api/blogs/${encodeURIComponent(idOrSlug)}`, locale))

export const getTestimonials = (locale?: Locale) =>
  apiFetch<{ data: Testimonial[]; total: number }>(withLocale("/api/testimonials", locale))

export const submitContact = (payload: ContactPayload) =>
  apiFetch<ContactResponse>("/api/contact-us", { method: "POST", body: payload })

export const getCandidates = (params: {
  limit?: number
  profession?: string
  country?: string
  skill?: string
} = {}, locale?: Locale) => {
  const query = new URLSearchParams()
  if (params.limit) query.set("limit", String(params.limit))
  if (params.profession) query.set("profession", params.profession)
  if (params.country) query.set("country", params.country)
  if (params.skill) query.set("skill", params.skill)
  const qs = query.toString()
  return apiFetch<Paginated<CandidateSummary>>(withLocale(`/api/candidates${qs ? `?${qs}` : ""}`, locale))
}

export const getCandidateFilterOptions = (locale?: Locale) =>
  apiFetch<{
    professions: string[]
    preferredWorkCountries: string[]
    skillLevels: string[]
    labels?: Record<string, string>
  }>(withLocale("/api/candidates/filter-options", locale))

export const getCandidate = (id: string, locale?: Locale) =>
  apiFetch<CandidateProfile>(withLocale(`/api/candidates/${encodeURIComponent(id)}`, locale))
