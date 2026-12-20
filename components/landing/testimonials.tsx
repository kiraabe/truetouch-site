"use client"

import { Quote, Star } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { getTestimonials, type Testimonial } from "@/lib/api"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Item, Reveal, Stagger } from "./motion"

// Heading and stats are static copy from the template: edit freely.
// The testimonials themselves now come from the admin (testimonials table).
const stats = [
  { value: "10+", label: "CRM modules" },
  { value: "100+", label: "Reusable UI patterns" },
  { value: "100%", label: "TypeScript ready" },
]

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?"

function Stars({ rating, className }: { rating: number; className: string }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${className} ${i < rating ? "fill-current" : "opacity-25"}`} />
      ))}
    </div>
  )
}

function Avatar({ t, className }: { t: Testimonial; className: string }) {
  if (t.avatar_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={t.avatar_url} alt="" loading="lazy" className={`${className} rounded-full object-cover`} />
  }
  return (
    <div className={`${className} flex items-center justify-center rounded-full bg-background text-xs font-bold text-foreground`}>
      {initialsOf(t.client_name)}
    </div>
  )
}

const roleOf = (t: Testimonial) => [t.designation, t.company_name].filter(Boolean).join(", ")

export function Testimonials() {
  const { data, loading, error } = useApi(getTestimonials)
  const items = data?.data ?? []

  // Nothing to show (load failed or admin has no active testimonials): hide the section.
  if (!loading && (error || items.length === 0)) return null

  const [featured, ...rest] = items

  return (
    <Section id="testimonials" className="border-t py-20">
      <Reveal>
        <SectionHeading
          eyebrow="TESTIMONIALS"
          title="A better starting point for your next CRM."
          description="Nexora is designed to help developers move from an empty project to a polished CRM experience much faster."
        />
      </Reveal>

      {loading ? (
        <div className="mt-16 grid gap-4 lg:grid-cols-5" aria-busy="true">
          <Skeleton className="h-72 rounded-2xl lg:col-span-3" />
          <div className="grid gap-4 lg:col-span-2">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      ) : (
        <div className="mt-16 grid gap-4 lg:grid-cols-5">
          <Reveal variant="slideLeft" className={rest.length ? "lg:col-span-3" : "lg:col-span-5"}>
            <figure className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-foreground p-8 text-background sm:p-10">
              <Quote className="absolute right-6 top-6 size-24 text-background/5" />

              <div>
                <div className="flex items-center justify-between">
                  <div className="text-amber-400">
                    <Stars rating={featured.rating} className="size-4" />
                  </div>
                  <span className="rounded-full border border-background/20 px-3 py-1 text-xs font-medium text-background/70">
                    {featured.company_name}
                  </span>
                </div>

                <blockquote className="mt-8 text-xl font-medium leading-relaxed tracking-tight sm:text-2xl">
                  “{featured.text}”
                </blockquote>
              </div>

              <figcaption className="mt-10 flex items-center gap-3 border-t border-background/15 pt-6">
                <Avatar t={featured} className="size-10" />
                <div>
                  <div className="text-sm font-semibold">{featured.client_name}</div>
                  <div className="text-xs text-background/60">{roleOf(featured)}</div>
                </div>
              </figcaption>
            </figure>
          </Reveal>

          {rest.length > 0 && (
            <Stagger delay={0.05} className="grid gap-4 lg:col-span-2">
              {rest.map((t) => (
                <Item key={t.id}>
                  <figure className="flex h-full flex-col justify-between rounded-2xl border bg-card p-6 shadow-xs transition-colors hover:bg-muted/30">
                    <div className="flex items-center justify-between">
                      <div className="text-amber-500">
                        <Stars rating={t.rating} className="size-3" />
                      </div>
                      <span className="text-xs text-muted-foreground">{t.company_name}</span>
                    </div>

                    <blockquote className="mt-4 text-sm leading-relaxed text-foreground">“{t.text}”</blockquote>

                    <figcaption className="mt-5 flex items-center gap-3">
                      <Avatar t={t} className="size-8 bg-muted" />
                      <div className="leading-tight">
                        <div className="text-xs font-semibold text-foreground">{t.client_name}</div>
                        <div className="text-xs text-muted-foreground">{roleOf(t)}</div>
                      </div>
                    </figcaption>
                  </figure>
                </Item>
              ))}
            </Stagger>
          )}
        </div>
      )}

      <Stagger
        delay={0.05}
        className="mt-4 grid divide-y overflow-hidden rounded-2xl border bg-muted/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        {stats.map((stat) => (
          <Item key={stat.label}>
            <div className="flex h-full flex-col items-center justify-center px-6 py-6 text-center">
              <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">{stat.value}</dd>
              <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
            </div>
          </Item>
        ))}
      </Stagger>
    </Section>
  )
}
