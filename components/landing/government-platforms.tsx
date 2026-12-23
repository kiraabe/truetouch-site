"use client"

import { governmentContent } from "@/lib/home-content"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Reveal } from "./motion"

const logoPlatforms = governmentContent.platforms.filter((platform) => platform.logo)

export function GovernmentPlatforms() {
  return (
    <Section id="government-platforms" className="border-t py-20 sm:py-24">
      <Reveal>
        <SectionHeading
          eyebrow={governmentContent.eyebrow}
          title={governmentContent.title}
        />
      </Reveal>

      <ul className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {logoPlatforms.map((platform) => (
          <li key={platform.name}>
            <a
              href={platform.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={platform.name}
              className="flex h-48 items-center justify-center rounded-2xl border bg-white p-8 shadow-xs transition-colors hover:bg-neutral-50 sm:h-56"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={platform.logo}
                alt=""
                loading="lazy"
                className="max-h-full max-w-full object-contain"
              />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
