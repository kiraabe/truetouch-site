"use client"

import * as React from "react"
import { BlogCard } from "@/components/landing/blog-card"
import { PaginationNav } from "@/components/landing/pagination-nav"
import { Section } from "@/components/landing/section"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { getBlogTags, getBlogs } from "@/lib/api"
import { useLocalization } from "@/lib/localization"

const PAGE_SIZE = Number(process.env.NEXT_PUBLIC_BLOG_PAGE_SIZE ?? 9)

export default function BlogIndexPage() {
  const { locale, t } = useLocalization()
  const [activeTag, setActiveTag] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [retry, setRetry] = React.useState(0)
  const { data, error, loading } = useApi(
    () => getBlogs({ limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, tag: activeTag || undefined }, locale),
    [activeTag, page, retry, locale]
  )
  const { data: tagsData } = useApi(() => getBlogTags(locale), [locale])
  const posts = data?.data ?? []
  const total = data?.total ?? 0
  const tags = tagsData ?? []
  const failed = Boolean(error)
  const pageCount = Math.ceil(total / PAGE_SIZE)

  const selectTag = (tag: string) => {
    setActiveTag(tag)
    setPage(1)
  }

  return (
    <>
      <section className="border-b px-4 pb-12 pt-32 sm:px-6 sm:pt-36 md:pb-16 md:pt-40 lg:px-8">
        <div className="hero-in mx-auto max-w-6xl text-center">
          <h1 className="text-balance text-4xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl lg:text-[56px]">
            {t("Insights & updates")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
            {t("News, guidance, and stories from the TrueTouch team.")}
          </p>
        </div>
      </section>

      <Section className="py-16 sm:py-20">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{t("THE BLOG")}</p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight">{t("Latest articles")}</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-end">
            {t("Browse practical insights on recruitment, staffing, and working with TrueTouch.")}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter articles by category">
          {[{ label: t("All articles"), value: "" }, ...tags.map((tag) => ({ label: tag, value: tag }))].map(({ label, value }) => {
            const selected = activeTag === value
            return (
              <button
                key={value || "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => selectTag(value)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${selected ? "border-foreground bg-foreground text-background" : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div aria-busy={loading} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => <BlogCard key={post.id} post={post} />)}
          {loading && Array.from({ length: Math.min(PAGE_SIZE, 9) }).map((_, index) => (
            <Skeleton key={index} className="h-80 rounded-2xl" />
          ))}
        </div>

        {!loading && !failed && posts.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground">
            {activeTag ? t("No articles in this category yet.") : t("No articles yet.")}
          </p>
        )}
        {failed && (
          <div className="mt-10 text-center">
            <p className="mb-3 text-sm text-destructive">{t("Could not load articles.")}</p>
            <Button variant="outline" onClick={() => setRetry((attempt) => attempt + 1)}>{t("Try again")}</Button>
          </div>
        )}
        {!loading && !failed && pageCount > 1 && (
          <PaginationNav page={page} pageCount={pageCount} onPageChange={setPage} label="Blog pagination" />
        )}
      </Section>
    </>
  )
}
