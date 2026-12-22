"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { homeAboutContent as about } from "@/lib/home-content"

import { Section } from "./section"
import { Item, Reveal, Stagger } from "./motion"

export function About() {
  return (
    <Section id="about" className="scroll-mt-16 border-t py-20 sm:py-24">
      <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal variant="slideLeft">
          <div className="relative">
            <img
              src={about.image.src}
              alt={about.image.alt}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-2xl border object-cover shadow-xs"
            />
            <div className="absolute start-4 bottom-4 rounded-xl bg-amber-400 px-5 py-3 text-neutral-950 shadow-lg sm:start-6 sm:bottom-6">
              <p className="text-3xl font-semibold leading-none">{about.experience.value}</p>
              <p className="mt-1 text-xs font-medium">{about.experience.label}</p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4">
            {about.stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border bg-card px-6 py-5 text-center shadow-xs">
                <dd className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">{stat.value}</dd>
                <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal>
          <p className="text-xs font-semibold tracking-[0.2em] text-primary">{about.eyebrow}</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{about.title}</h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">{about.intro}</p>

          <Stagger className="mt-8 space-y-5">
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
        </Reveal>
      </div>
    </Section>
  )
}
