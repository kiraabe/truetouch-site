"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { getTestimonials, type Testimonial } from "@/lib/api"
import { sampleTestimonials } from "@/lib/home-content"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Reveal } from "./motion"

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
  const { data, loading } = useApi(getTestimonials)
  const track = useRef<HTMLDivElement>(null)

  const live = data?.data ?? []
  const isSample = !loading && live.length === 0
  const items = isSample ? sampleTestimonials : live

  const average = isSample ? "0.0" : (items.reduce((sum, t) => sum + t.rating, 0) / (items.length || 1)).toFixed(1)
  const stats = [
    { value: `${average} / 5`, label: "Average rating" },
    { value: isSample ? "00" : String(items.length), label: "Customer reviews" },
  ]

  const scroll = (direction: 1 | -1) => {
    const el = track.current
    if (el) el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" })
  }

  return (
    <Section id="testimonials" className="border-t py-20">
      <Reveal>
        <SectionHeading
          eyebrow="TESTIMONIALS"
          title="What our customers say"
          description="Experiences from households and businesses we have worked with."
        />
      </Reveal>

      {loading ? (
        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          <Skeleton className="h-60 rounded-2xl" />
          <Skeleton className="hidden h-60 rounded-2xl md:block" />
          <Skeleton className="hidden h-60 rounded-2xl lg:block" />
        </div>
      ) : (
        <Reveal className="mt-16">
          <div
            ref={track}
            tabIndex={0}
            role="region"
            aria-label="Customer reviews"
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((t) => (
              <figure
                key={t.id}
                className="flex shrink-0 basis-full snap-start flex-col justify-between rounded-2xl border bg-card p-6 md:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
              >
                <div className="flex items-center justify-between">
                  <div className="text-amber-500">
                    <Stars rating={t.rating} className="size-4" />
                  </div>
                  <Quote className="size-6 text-muted-foreground/30" />
                </div>

                <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-foreground">“{t.text}”</blockquote>

                <figcaption className="mt-6 flex items-center gap-3 border-t pt-4">
                  <Avatar t={t} className="size-9 border" />
                  <div className="leading-tight">
                    <div className="text-sm font-semibold">{t.client_name}</div>
                    <div className="text-xs text-muted-foreground">{roleOf(t)}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" size="icon" aria-label="Previous reviews" onClick={() => scroll(-1)}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="outline" size="icon" aria-label="Next reviews" onClick={() => scroll(1)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </Reveal>
      )}

      {!loading && (
        <dl className="mt-6 grid divide-y overflow-hidden rounded-2xl border bg-muted/20 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center px-6 py-6 text-center">
              <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">{stat.value}</dd>
              <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </Section>
  )
}
