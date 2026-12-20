import type { Metadata } from "next"
import Link from "next/link"

import { Item, Reveal, Stagger } from "@/components/landing/motion"
import { Section } from "@/components/landing/section"
import { SectionHeading } from "@/components/landing/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { aboutContent as c } from "@/lib/site-config"

export const metadata: Metadata = { title: "About" }

export default function AboutPage() {
  return (
    <>
      <Section className="pt-32 sm:pt-40">
        <Reveal>
          <SectionHeading eyebrow={c.eyebrow} title={c.title} description={c.intro} />
        </Reveal>

        <Reveal>
          <div className="mx-auto mt-12 max-w-3xl space-y-5 text-base leading-8 text-muted-foreground">
            {c.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section className="border-t py-20">
        <Reveal>
          <SectionHeading title={c.valuesTitle} />
        </Reveal>

        <Stagger delay={0.05} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.values.map((v) => (
            <Item key={v.title}>
              <div className="h-full rounded-2xl border bg-card p-6 shadow-xs">
                <h3 className="text-lg font-semibold tracking-tight">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.text}</p>
              </div>
            </Item>
          ))}
        </Stagger>

        <Stagger
          delay={0.05}
          className="mt-4 grid divide-y overflow-hidden rounded-2xl border bg-muted/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          {c.stats.map((s) => (
            <Item key={s.label}>
              <dl className="flex h-full flex-col items-center justify-center px-6 py-6 text-center">
                <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">{s.value}</dd>
                <dt className="mt-1 text-xs text-muted-foreground">{s.label}</dt>
              </dl>
            </Item>
          ))}
        </Stagger>

        <div className="mt-12 text-center">
          <Link href="/contact/" className={`${buttonVariants({ size: "lg" })} h-11 px-6`}>
            Get in touch
          </Link>
        </div>
      </Section>
    </>
  )
}
