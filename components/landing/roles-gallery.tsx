"use client"

import Image from "next/image"
import { useState } from "react"

import { Reveal } from "./motion"
import { Section } from "./section"
import { SectionHeading } from "./section-heading"

const roles = [
  {
    label: "Household support",
    title: "A little more help at home.",
    description: "Find household support suited to your family's needs and day-to-day routine.",
    image: "/images/who-we-help-1.webp",
    alt: "Two candidates with luggage at Addis Ababa Bole International Airport",
  },
  {
    label: "Childcare",
    title: "Care for growing families.",
    description: "Explore childcare and caregiving roles for the people who matter most.",
    image: "/images/who-we-help-2.webp",
    alt: "Group of candidates in matching green uniforms and white shirts",
  },
  {
    label: "Culinary",
    title: "Good work starts in the kitchen.",
    description: "Connect with culinary professionals for homes and hospitality teams.",
    image: "/images/who-we-help-3.webp",
    alt: "Larger group of candidates in green uniforms outside the airport",
  },
  {
    label: "Healthcare",
    title: "Support with care at its heart.",
    description: "Find experienced people for healthcare and elderly care roles.",
    image: "/images/who-we-help-4.webp",
    alt: "Three candidates holding passports and documents at the airport",
  },
  {
    label: "Skilled work",
    title: "The right skills for the job.",
    description: "Source skilled and semi-skilled professionals for your business.",
    image: "/images/who-we-help-5.webp",
    alt: "Five candidates in blue headscarves in front of the airport terminal",
  },
]

export function RolesGallery() {
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <Section className="border-t bg-muted/20 py-20 sm:py-24">
      <Reveal>
        <SectionHeading
          align="left"
          eyebrow="WHO WE HELP"
          title="People for the Work and Care That Matter."
          description="Explore the kinds of roles our team helps families and businesses recruit for across Saudi Arabia."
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
                aria-label={`${role.label}: ${role.title}`}
                aria-expanded={isActive}
                aria-controls={`role-gallery-panel-${index}`}
                onClick={() => setActiveIndex(index)}
                className={`group relative block w-full shrink-0 overflow-hidden rounded-2xl text-left transition-[height,flex-grow] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:h-full md:min-w-0 ${isActive ? "h-72 md:flex-[6]" : "h-[76px] md:flex-1"}`}
              >
                <Image
                  src={role.image}
                  alt={role.alt}
                  fill
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/5" />

                <span className={`absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/35 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm md:left-1/2 md:top-5 md:-translate-x-1/2 md:translate-y-0 ${isActive ? "md:hidden" : "md:[writing-mode:vertical-rl] md:rotate-180 md:whitespace-nowrap"}`}>
                  {role.label}
                </span>

                <span
                  id={`role-gallery-panel-${index}`}
                  className={`absolute inset-x-4 bottom-4 text-white transition-opacity duration-300 sm:inset-x-6 sm:bottom-6 ${isActive ? "opacity-100" : "pointer-events-none opacity-0"}`}
                  hidden={!isActive}
                >
                  <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-white/75">0{index + 1} / 0{roles.length} · {role.label}</span>
                  <span className="mt-2 block max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">{role.title}</span>
                  <span className="mt-2 block max-w-lg text-sm leading-6 text-white/85 sm:text-base">{role.description}</span>
                </span>
              </button>
            )
          })}
        </div>
      </Reveal>

      <p className="mt-4 text-xs text-muted-foreground">Select a panel to explore the roles we support.</p>
    </Section>
  )
}
