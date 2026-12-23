"use client"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Item, Reveal, Stagger } from "./motion"

const features = [
  { image: "/images/industry-domestic.jpg", title: "Domestic Helpers & Housekeeping" },
  { image: "/images/industry-childcare.jpg", title: "Childcare & Caregiving" },
  { image: "/images/industry-culinary.jpg", title: "Culinary Professionals" },
  { image: "/images/industry-skilled.jpg", title: "Skilled & Semi-Skilled Workers" },
  { image: "/images/industry-healthcare.jpg", title: "Healthcare & Elderly Care" },
  { image: "/images/industry-commercial.jpg", title: "Commercial Services" },
]

export function Features() {
  return (
    <Section id="features">
      {/* Section Heading */}
      <Reveal>
        <SectionHeading
          eyebrow="INDUSTRIES"
          title="Industries we support"
          description="We provide cutting-edge recruitment and workforce management solutions for positions ranging from entry-level to executive across diverse industries. With our extensive knowledge, network, and expertise, we can match you with the ideal role."
        />
      </Reveal>

      {/* Feature Grid */}
      <Stagger
        delay={0.05}
        className="mt-14 grid overflow-hidden rounded-2xl border bg-background sm:grid-cols-2 lg:grid-cols-3"
      >
        {features.map((feature) => (
          <Item
            key={feature.title}
            className="
              border-b border-r
              p-6
              transition-colors
              hover:bg-muted/30
              sm:p-7

              sm:[&:nth-child(2n)]:border-r-0
              sm:[&:nth-last-child(-n+2)]:border-b-0

              lg:[&:nth-child(2n)]:border-r
              lg:[&:nth-child(3n)]:border-r-0
              lg:[&:nth-last-child(-n+3)]:border-b-0
            "
          >
            <div className="flex size-11 items-center justify-center rounded-lg border border-border p-0.5 shadow">
              <img src={feature.image} alt={feature.title} loading="lazy" className="size-full rounded-md object-cover" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">{feature.title}</h3>
          </Item>
        ))}
      </Stagger>
    </Section>
  )
}
