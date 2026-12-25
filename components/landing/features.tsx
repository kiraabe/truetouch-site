"use client"

import { ArrowUpRight, Baby, Building2, ChefHat, HeartHandshake, HeartPulse, House } from "lucide-react"
import { useLocalization } from "@/lib/localization"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Item, Reveal, Stagger } from "./motion"

const features = [
  { image: "/images/industry-domestic-housekeeping.webp", title: "Domestic Helpers & Housekeeping", icon: House },
  { image: "/images/industry-childcare.webp", title: "Childcare & Caregiving", icon: Baby },
  { image: "/images/industry-culinary.webp", title: "Culinary Professionals", icon: ChefHat },
  { image: "/images/industry-healthcare.webp", title: "Healthcare", icon: HeartPulse },
  { image: "/images/industry-elderly-care.webp", title: "Elderly Care", icon: HeartHandshake },
  { image: "/images/industry-commercial-staff.webp", title: "Commercial Services", icon: Building2 },
]

export function Features() {
  const { t } = useLocalization()

  return (
    <Section id="features">
      {/* Section Heading */}
      <Reveal>
        <SectionHeading
          eyebrow="INDUSTRIES"
          title="Industries We Support"
          description="We provide cutting-edge recruitment and workforce management solutions for positions ranging from entry-level to executive across diverse industries. With our extensive knowledge, network, and expertise, we can match you with the ideal role."
        />
      </Reveal>

      {/* Feature Grid */}
      <Stagger
        delay={0.05}
        className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {features.map((feature) => {
          const Icon = feature.icon

          return (
            <Item key={feature.title} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted shadow-sm">
              <img
                src={feature.image}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div className="flex min-w-0 items-center gap-3 text-white">
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <h3 className="text-base font-semibold leading-snug sm:text-lg">{t(feature.title)}</h3>
                </div>
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/10 text-white backdrop-blur-sm transition-colors group-hover:bg-white group-hover:text-slate-950">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
            </Item>
          )
        })}
      </Stagger>
    </Section>
  )
}
