"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DbImage } from "@/components/ui/db-image"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { getTestimonials, type Testimonial } from "@/lib/api"
import { sampleTestimonials } from "@/lib/home-content"
import { useLocalization } from "@/lib/localization"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Reveal } from "./motion"

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?"

function Stars({ rating, className }: { rating: number; className: string }) {
  const { t } = useLocalization()
  return (
    <div className="flex gap-0.5" aria-label={t("${rating} out of 5", { rating })}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${className} ${i < rating ? "fill-current" : "opacity-25"}`} />
      ))}
    </div>
  )
}

function Avatar({ t, className }: { t: Testimonial; className: string }) {
  if (t.avatar_url) {
    return <DbImage src={t.avatar_url} className={`${className} rounded-full object-cover`} />
  }
  return (
    <div className={`${className} flex items-center justify-center rounded-full bg-background text-xs font-bold text-foreground`}>
      {initialsOf(t.client_name)}
    </div>
  )
}

const roleOf = (t: Testimonial) => [t.designation, t.company_name].filter(Boolean).join(", ")

export function Testimonials({
  sampleFallback = true,
  initial = null,
}: { sampleFallback?: boolean; initial?: { data: Testimonial[]; total: number } | null } = {}) {
  const { locale, t } = useLocalization()
  const { data, loading } = useApi(() => getTestimonials(locale), [locale], initial)
  const track = useRef<HTMLDivElement>(null)

  const live = data?.data ?? []
  const isSample = sampleFallback && !loading && live.length === 0
  const items = isSample ? sampleTestimonials : live

  const scroll = (direction: 1 | -1) => {
    const el = track.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * (document.documentElement.dir === "rtl" ? -1 : 1), behavior: "smooth" })
  }

  return (
    <Section id="testimonials" className="border-t py-20">
      <Reveal>
        <SectionHeading
          eyebrow={t("TESTIMONIALS")}
          title={t("What Our Customers Say")}
          description={t("Experiences from households and businesses we have worked with.")}
        />
      </Reveal>

      {loading ? (
        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          <Skeleton className="h-60 rounded-2xl" />
          <Skeleton className="hidden h-60 rounded-2xl md:block" />
          <Skeleton className="hidden h-60 rounded-2xl lg:block" />
        </div>
      ) : items.length > 0 ? (
        <Reveal className="mt-16">
          <div
            ref={track}
            tabIndex={0}
            role="region"
            aria-label={t("Customer reviews")}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item) => {
              const clientName = isSample
                ? t("Sample customer ${n}", { n: Math.abs(item.id) })
                : item.client_name
              const companyName = isSample ? t(item.company_name) : item.company_name
              const reviewText = isSample ? t(item.text) : item.text
              const role = isSample
                ? [item.designation, companyName].filter(Boolean).join(", ")
                : roleOf(item)

              return (
                <figure
                  key={item.id}
                  className="flex shrink-0 basis-full snap-start flex-col justify-between rounded-2xl border bg-card p-6 md:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-[#A9C731]">
                      <Stars rating={item.rating} className="size-4" />
                    </div>
                    <Quote className="size-6 text-muted-foreground/30" />
                  </div>

                  <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-foreground">“{reviewText}”</blockquote>

                  <figcaption className="mt-6 flex items-center gap-3 border-t pt-4">
                    <Avatar t={{ ...item, client_name: clientName }} className="size-9 border" />
                    <div className="leading-tight">
                      <div className="text-sm font-semibold">{clientName}</div>
                      <div className="text-xs text-muted-foreground">{role}</div>
                    </div>
                  </figcaption>
                </figure>
              )
            })}
          </div>

          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" size="icon" aria-label={t("Previous reviews")} onClick={() => scroll(-1)}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="outline" size="icon" aria-label={t("Next reviews")} onClick={() => scroll(1)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </Reveal>
      ) : (
        <p className="mt-12 text-center text-sm text-muted-foreground">
          {t("Customer stories will be shared here as they become available.")}
        </p>
      )}

    </Section>
  )
}
