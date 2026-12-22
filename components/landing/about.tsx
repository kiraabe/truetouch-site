"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { homeAboutContent as about } from "@/lib/home-content"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Item, Reveal, Stagger } from "./motion"

export function About() {
  return (
    <Section id="about" className="scroll-mt-16 border-t py-20 sm:py-24">
      <Reveal>
        <SectionHeading eyebrow={about.eyebrow} title={about.title} description={about.intro} />
      </Reveal>

      <div className="mt-16 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal variant="slideLeft">
          <img
            src={about.image.src}
            alt={about.image.alt}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-2xl border object-cover shadow-xs"
          />
        </Reveal>

        <div>
          <Stagger className="space-y-5">
            {about.strengths.map((strength) => (
              <Item key={strength.title} className="flex gap-3">
                <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="size-3" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{strength.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{strength.text}</p>
                </div>
              </Item>
            ))}
          </Stagger>

          <Link href={about.cta.href} className={`${buttonVariants({ size: "lg" })} mt-8 h-11 gap-2 px-6`}>
            {about.cta.label}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <dl className="mt-16 grid divide-y overflow-hidden rounded-2xl border bg-muted/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {about.stats.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center px-6 py-6 text-center">
            <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">{stat.value}</dd>
            <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </Section>
  )
}
