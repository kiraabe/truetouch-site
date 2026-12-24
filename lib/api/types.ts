// Response shapes of the TrueTouch backend (see truetouch-backend/README.md).

export interface Paginated<T> {
  data: T[]
  total: number
  limit: number
  offset: number
}

export interface BlogAuthor {
  name: string | null
  role: string | null
  avatar_url: string | null
}

export interface BlogSummary {
  id: string
  slug: string
  title: string
  title_am: string | null
  excerpt: string | null
  image_url: string | null
  author: BlogAuthor
  published_at: string | null
  reading_time: string | null
  tags: string[]
}

export interface BlogPost extends BlogSummary {
  author: BlogAuthor & { bio: string | null }
  /** Raw HTML written in the admin editor. Always sanitize before rendering. */
  content: string
  pull_quote: { text: string; author: string | null } | null
  previous_post_slug: string | null
  next_post_slug: string | null
  view_count: number
}

export interface Testimonial {
  id: number
  client_name: string
  company_name: string
  designation: string
  rating: number
  text: string
  avatar_url: string | null
}

export interface ContactPayload {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  /** Honeypot: must stay empty. Real visitors never see or fill it. */
  website?: string
}

export interface ContactResponse {
  success: boolean
  message: string
}

export interface CandidateSummary {
  id: string
  full_name: string
  profession: string | null
  location: string | null
  preferred_work_country: string | null
  religion: string | null
  nationality: string | null
  gender: string | null
  age: number | null
  status: string
  skills: string[]
  skill_level: string
  profile_picture_url: string
}

export interface CandidateProfile extends CandidateSummary {
  marital_status: string | null
  education_level: string | null
  languages: string[]
  city: string | null
  country: string | null
  cv_url: string | null
}
