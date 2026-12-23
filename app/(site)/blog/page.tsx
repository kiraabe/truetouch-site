"use client"

import * as React from "react"

import { BlogCard } from "@/components/landing/blog-card"
import { Section } from "@/components/landing/section"
import { SectionHeading } from "@/components/landing/section-heading"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getBlogs, type BlogSummary } from "@/lib/api"

const PAGE_SIZE = Number(process.env.NEXT_PUBLIC_BLOG_PAGE_SIZE ?? 5)

export default function BlogIndexPage() {
  const [posts, setPosts] = React.useState<BlogSummary[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [failed, setFailed] = React.useState(false)
  const loadedRef = React.useRef(0)
  const startedRef = React.useRef(false)

  const loadMore = React.useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const res = await getBlogs({ limit: PAGE_SIZE, offset: loadedRef.current })
      loadedRef.current += res.data.length
      setPosts((prev) => [...prev, ...res.data])
      setTotal(res.total)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    void loadMore()
  }, [loadMore])

  return (
    <>
      <Section className="pt-32 sm:pt-40">
          <SectionHeading eyebrow="BLOG" title="Articles" />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <BlogCard key={p.id} post={p} />)}
            {loading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
          </div>

          {!loading && !failed && posts.length === 0 && (
            <p className="mt-12 text-center text-muted-foreground">No articles yet.</p>
          )}
          {failed && (
            <div className="mt-10 text-center">
              <p className="mb-3 text-sm text-destructive">Could not load articles.</p>
              <Button variant="outline" onClick={() => void loadMore()}>Try again</Button>
            </div>
          )}
          {!loading && !failed && posts.length < total && (
            <div className="mt-10 text-center">
              <Button variant="outline" onClick={() => void loadMore()}>Load more</Button>
            </div>
          )}
      </Section>
    </>
  )
}
