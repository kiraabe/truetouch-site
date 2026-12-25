"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import DOMPurify from "dompurify"
import { ArrowLeft } from "lucide-react"

import { blogHref, formatDate } from "@/components/landing/blog-card"
import { Section } from "@/components/landing/section"
import { DbImage } from "@/components/ui/db-image"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { ApiError, getBlog, type BlogPost } from "@/lib/api"
import { useLocalization } from "@/lib/localization"

// The admin editor saves HTML. Sanitize it, and fall back to plain text if it isn't HTML.
const looksLikeHtml = (s: string) => /<\/?[a-z][\s\S]*>/i.test(s)

function PostBody({ content }: { content: string }) {
  const html = React.useMemo(
    () => (looksLikeHtml(content) ? DOMPurify.sanitize(content, { USE_PROFILES: { html: true } }) : null),
    [content]
  )
  const cls =
    "mt-10 space-y-5 text-base leading-8 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-s-4 [&_blockquote]:ps-4 [&_blockquote]:italic " +
    "[&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:rounded-xl " +
    "[&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6"
  return html !== null ? (
    <div className={cls} dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div className={`${cls} whitespace-pre-line`}>{content}</div>
  )
}

function Article({ post }: { post: BlogPost }) {
  const { t } = useLocalization()
  return (
    <article>
      <p className="text-sm text-muted-foreground">
        {[formatDate(post.published_at), post.reading_time].filter(Boolean).join(" · ")}
      </p>
      <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">{post.title}</h1>
      {post.excerpt && <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>}

      {post.author.name && (
        <div className="mt-6 flex items-center gap-3">
          {post.author.avatar_url && (
            <DbImage src={post.author.avatar_url} className="size-10 rounded-full object-cover" />
          )}
          <div className="text-sm leading-tight">
            <div className="font-medium">{post.author.name}</div>
            {post.author.role && <div className="text-muted-foreground">{post.author.role}</div>}
          </div>
        </div>
      )}

      <DbImage src={post.image_url} className="mt-8 aspect-video w-full rounded-2xl object-cover" />

      <PostBody content={post.content} />

      {post.pull_quote && (
        <blockquote className="mt-10 border-s-4 ps-4 text-xl italic">
          “{post.pull_quote.text}”
          {post.pull_quote.author && <footer className="mt-2 text-sm not-italic text-muted-foreground">{post.pull_quote.author}</footer>}
        </blockquote>
      )}

      {post.tags.length > 0 && (
        <ul className="mt-10 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <li key={t} className="rounded-full border px-3 py-1 text-xs text-muted-foreground">{t}</li>
          ))}
        </ul>
      )}

      {(post.previous_post_slug || post.next_post_slug) && (
        <nav className="mt-12 flex justify-between border-t pt-6 text-sm font-medium">
          {post.previous_post_slug ? <Link href={blogHref(post.previous_post_slug)}>{t("← Previous")}</Link> : <span />}
          {post.next_post_slug ? <Link href={blogHref(post.next_post_slug)}>{t("Next →")}</Link> : <span />}
        </nav>
      )}
    </article>
  )
}

function PostLoader({ slug }: { slug: string }) {
  const { locale } = useLocalization()
  const { data, error, loading } = useApi(() => getBlog(slug, locale), [slug, locale])
  const { t } = useLocalization()

  if (loading) {
    return (
      <div aria-busy="true" className="space-y-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    )
  }
  if (error || !data) {
    const notFound = error instanceof ApiError && error.status === 404
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-semibold">{notFound ? t("Article not found") : t("Could not load this article")}</h1>
        <p className="mt-2 text-muted-foreground">{notFound ? t("It may have been removed or unpublished.") : t("Please try again in a moment.")}</p>
      </div>
    )
  }
  return <Article post={data} />
}

function PostPageInner() {
  const { t } = useLocalization()
  const slug = useSearchParams().get("slug")
  return slug ? (
    <PostLoader slug={slug} />
  ) : (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">{t("Article not found")}</h1>
    </div>
  )
}

export default function BlogPostPage() {
  const { t } = useLocalization()
  return (
    <>
      <Section className="pt-32 sm:pt-40">
          <div className="mx-auto max-w-3xl">
            <Link href="/blog/" className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" /> {t("All articles")}
            </Link>
            {/* useSearchParams needs a Suspense boundary for static export */}
            <React.Suspense fallback={<Skeleton className="h-10 w-3/4" />}>
              <PostPageInner />
            </React.Suspense>
          </div>
      </Section>
    </>
  )
}
