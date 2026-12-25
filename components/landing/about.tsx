"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { useLocalization } from "@/lib/localization"
import { cn } from "@/lib/utils"
import { homeAboutContent as about } from "@/lib/home-content"

import { Section } from "./section"
import { CountUp, Item, Reveal, Stagger } from "./motion"

export function About({
  showStats = true,
  ctaHref = about.cta.href,
  ctaLabel = about.cta.label,
  title = about.title,
}: {
  showStats?: boolean
  ctaHref?: string
  ctaLabel?: string
  title?: string
}) {
  const { t } = useLocalization()

  return (
    <Section id="about" className="scroll-mt-16 border-t py-20 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-stretch lg:gap-16">
        <Reveal variant="slideLeft" className="lg:flex lg:h-full lg:flex-col lg:justify-between">
          <div className="relative">
            <Image
              src={about.image.src}
              alt={t(about.image.alt)}
              width={1200}
              height={800}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="aspect-[3/2] w-full rounded-2xl border object-cover shadow-xs"
            />
            {showStats && (
              <div className="absolute -bottom-7 start-4 flex items-center gap-3 rounded-2xl bg-[#A9C731] px-6 py-5 text-white shadow-lg sm:start-6 sm:gap-4 sm:px-8 sm:py-6">
                <p className="text-4xl font-bold leading-none sm:text-5xl">
                  <CountUp value={about.experience.value} />
                </p>
                <p className="text-sm font-semibold">{t(about.experience.label)}</p>
              </div>
            )}
          </div>

          {showStats && (
            <dl className="mt-10 grid grid-cols-2 gap-4">
              {about.stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border bg-card px-4 py-8 text-center shadow-xs sm:px-6">
                  <dd className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                    <CountUp value={stat.value} />
                  </dd>
                  <dt className="mt-3 text-sm text-muted-foreground">{t(stat.label)}</dt>
                </div>
              ))}
            </dl>
          )}
        </Reveal>

        <Reveal>
          <p className="mb-4 text-sm font-medium text-[#A9C731]">{t(about.eyebrow)}</p>
          <h2 className="text-balance text-3xl font-semibold uppercase tracking-[-0.035em] sm:text-4xl lg:text-5xl">{t(title)}</h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">{t(about.intro)}</p>

          <Stagger className="mt-8 space-y-5">
            {about.strengths.map((strength) => (
              <Item key={strength.title} className="flex gap-3">
                <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="size-3" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{t(strength.title)}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{t(strength.text)}</p>
                </div>
              </Item>
            ))}
          </Stagger>

          <Link href={ctaHref} className={cn(buttonVariants({ size: "lg" }), "mt-8 h-11 gap-2 rounded-full px-6 !text-white")}>
            {t(ctaLabel)}
            <ArrowRight className="size-4" />
          </Link>
        </Reveal>
      </div>
    </Section>
  )
}
