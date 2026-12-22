"use client"

import { ArrowUpRight, Landmark } from "lucide-react"

import { governmentContent } from "@/lib/home-content"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Reveal } from "./motion"

export function GovernmentPlatforms() {
  return (
    <Section id="government-platforms" className="border-t py-20 sm:py-24">
      <Reveal>
        <SectionHeading
          eyebrow={governmentContent.eyebrow}
          title={governmentContent.title}
          description={governmentContent.description}
        />
      </Reveal>

      <div className="mt-16 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 gap-4 pe-4"
            >
              {governmentContent.platforms.map((platform) => (
                <li key={platform.name} className="w-64 shrink-0 sm:w-72">
                  <a
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="group flex h-full flex-col items-center rounded-2xl border bg-card p-6 text-center shadow-xs transition-colors hover:bg-muted/30"
                  >
                    {/* White plate keeps official logos legible in dark mode */}
                    <div className="flex h-24 w-full items-center justify-center rounded-xl border bg-white p-4">
                      {platform.logo ? (
                        <img src={platform.logo} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <Landmark className="size-10 text-neutral-500" aria-hidden />
                      )}
                    </div>
                    <h3 className="mt-5 text-sm font-semibold">{platform.name}</h3>
                    <p className="mt-2 flex-1 text-xs leading-5 text-muted-foreground">{platform.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                      Visit website
                      <ArrowUpRight className="size-4" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </Section>
  )
}
