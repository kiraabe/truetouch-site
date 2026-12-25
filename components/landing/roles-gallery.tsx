"use client"

import Image from "next/image"
import { useState } from "react"

import { useLocalization } from "@/lib/localization"

import { Reveal } from "./motion"
import { Section } from "./section"
import { SectionHeading } from "./section-heading"

const roles = [
  {
    label: "Airport departure",
    title: "Ready for the journey ahead.",
    description: "Candidates arrive at the airport with their luggage and travel papers, ready to fly out.",
    image: "/images/who-we-help-1.webp",
    alt: "Two candidates with luggage at Addis Ababa Bole International Airport",
  },
  {
    label: "Group travel",
    title: "Travelling together, prepared as one team.",
    description: "Matching uniforms make groups easy to find and guide through airport procedures.",
    image: "/images/who-we-help-2.webp",
    alt: "Group of candidates in matching green uniforms and white shirts",
  },
  {
    label: "Team transfer",
    title: "Organised from the first step.",
    description: "Large groups are gathered and checked in together before their flight.",
    image: "/images/who-we-help-3.webp",
    alt: "Larger group of candidates in green uniforms outside the airport",
  },
  {
    label: "Travel documents",
    title: "Every passport and document in order.",
    description: "Passports and paperwork are checked before candidates set off.",
    image: "/images/who-we-help-4.webp",
    alt: "Three candidates holding passports and documents at the airport",
  },
  {
    label: "Arrival support",
    title: "Supported at every airport step.",
    description: "From the terminal to the gate, our team keeps candidates informed as they travel.",
    image: "/images/who-we-help-5.webp",
    alt: "Five candidates in blue headscarves in front of the airport terminal",
  },
]

export function RolesGallery() {
  const [activeIndex, setActiveIndex] = useState(0)
  const { t } = useLocalization()

  return (
    <Section className="border-t bg-muted/20 py-20 sm:py-24">
      <Reveal>
        <SectionHeading
          align="left"
          eyebrow="TRAVEL SUPPORT"
          title="Employees Travelling With Care."
          description="See how our team prepares and accompanies candidates on their journey from departure to their new workplace in Saudi Arabia."
        />
      </Reveal>

      <Reveal>
        <div className="mt-10 flex flex-col gap-2 md:h-[390px] md:flex-row md:gap-3">
          {roles.map((role, index) => {
            const isActive = activeIndex === index

            return (
              <button
                key={role.label}
                type="button"
                aria-label={`${t(role.label)}: ${t(role.title)}`}
                aria-expanded={isActive}
                aria-controls={`role-gallery-panel-${index}`}
                onClick={() => setActiveIndex(index)}
                className={`group relative block w-full shrink-0 overflow-hidden rounded-2xl text-start transition-[height,flex-grow] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:h-full md:min-w-0 ${isActive ? "h-72 md:flex-[6]" : "h-[76px] md:flex-1"}`}
              >
                <Image
                  src={role.image}
                  alt={t(role.alt)}
                  fill
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/5" />

                <span className={`absolute start-4 top-1/2 -translate-y-1/2 rounded-full bg-black/35 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm md:left-1/2 md:top-5 md:-translate-x-1/2 md:translate-y-0 ${isActive ? "md:hidden" : "md:[writing-mode:vertical-rl] md:rotate-180 md:whitespace-nowrap"}`}>
                  {t(role.label)}
                </span>

                <span
                  id={`role-gallery-panel-${index}`}
                  className={`absolute inset-x-4 bottom-4 text-white transition-opacity duration-300 sm:inset-x-6 sm:bottom-6 ${isActive ? "opacity-100" : "pointer-events-none opacity-0"}`}
                  hidden={!isActive}
                >
                  <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-white/75">0{index + 1} / 0{roles.length} · {t(role.label)}</span>
                  <span className="mt-2 block max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">{t(role.title)}</span>
                  <span className="mt-2 block max-w-lg text-sm leading-6 text-white/85 sm:text-base">{t(role.description)}</span>
                </span>
              </button>
            )
          })}
        </div>
      </Reveal>

      <p className="mt-4 text-xs text-muted-foreground">{t("Select a panel to explore the roles we support.")}</p>
    </Section>
  )
}
