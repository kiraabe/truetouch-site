"use client"

import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { getLatestBlogs, type BlogSummary, type Paginated } from "@/lib/api"
import { useLocalization } from "@/lib/localization"

import { BlogCard } from "./blog-card"
import { Section } from "./section"
import { SectionHeading } from "./section-heading"

interface BlogLatestProps {
  limit?: number
  eyebrow?: string
  title?: string
  description?: string
  initial?: Paginated<BlogSummary> | null
}

/** Latest published posts from the admin. Hides itself when there are none. */
export function BlogLatest({
  limit = 3,
  eyebrow,
  title,
  description,
  initial = null,
}: BlogLatestProps) {
  const { locale, t } = useLocalization()
  const localizedEyebrow = eyebrow === undefined ? t("BLOG") : eyebrow
  const localizedTitle = title === undefined ? t("Latest Articles") : title
  const { data, loading, error } = useApi(() => getLatestBlogs(limit, locale), [limit, locale], initial)
  const posts = data?.data ?? []

  if (!loading && (error || posts.length === 0)) return null

  return (
    <Section id="blog" className="border-t py-20">
      <SectionHeading eyebrow={localizedEyebrow} title={localizedTitle} description={description} />

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy={loading}>
        {loading
          ? Array.from({ length: limit }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)
          : posts.map((p) => <BlogCard key={p.id} post={p} />)}
      </div>

      {!loading && (data?.total ?? 0) > posts.length && (
        <div className="mt-10 text-center">
          <Link href="/blog/" className="text-sm font-medium text-primary hover:underline">
            {t("View all articles")}
          </Link>
        </div>
      )}
    </Section>
  )
}
