import Link from "next/link"

import type { BlogSummary } from "@/lib/api"

export const blogHref = (slug: string) => `/blog/post/?slug=${encodeURIComponent(slug)}`

export const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : ""

export function BlogCard({ post }: { post: BlogSummary }) {
  return (
    <Link
      href={blogHref(post.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-colors hover:bg-muted/30"
    >
      <div className="aspect-video w-full overflow-hidden bg-muted">
        {post.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.image_url}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="text-xs text-muted-foreground">
          {[formatDate(post.published_at), post.reading_time].filter(Boolean).join(" · ")}
        </div>
        <h3 className="text-lg font-semibold leading-snug tracking-tight">{post.title}</h3>
        {post.excerpt && <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>}
        {post.author.name && <div className="mt-auto pt-3 text-xs font-medium">{post.author.name}</div>}
      </div>
    </Link>
  )
}
