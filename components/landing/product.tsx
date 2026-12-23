"use client"

import { ArrowUpRight, Check } from "lucide-react"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Item, Reveal, Stagger } from "./motion"
import { ProductGlobe } from "./product-globe"

export function Product() {
  return (
    <Section
      id="product"
      className="dark relative overflow-hidden border-t bg-background pt-16 text-foreground sm:pt-24 lg:pt-28"
    >
      {/* Background Radial Dot Pattern */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_100%)]"
        aria-hidden="true"
      />

      {/* Section Heading */}
      <Reveal>
        <SectionHeading
          eyebrow="OUR SERVICES"
          title="Quality Staffing Solutions You Can Trust"
          description="We specialize in supplying quality manpower to employers across Qatar, Oman, Saudi Arabia, Kuwait, Jordan, UAE, Bahrain, and Lebanon. We source, vet, and place skilled professionals from across Asia and Africa—ensuring reliable, competent staff that meets your exact requirements."
        />
      </Reveal>

      <div className="relative mt-16 grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* Content */}
        <Reveal variant="slideLeft">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">
              <span className="size-1.5 rounded-full bg-primary" />
              STAFFING SOLUTIONS
            </p>

            <h3 className="mt-5 text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              A reliable team, from sourcing through placement.
            </h3>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              We focus on the skills, experience, and role requirements you set, with clear support throughout the recruitment process.
            </p>

            {/* Benefits */}
            <Stagger className="mt-8 space-y-4">
              <Item>
                <div className="flex gap-3">
                  <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3" />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      Source across Asia and Africa
                    </h4>

                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      Reach a broad pool of skilled professionals for your open roles.
                    </p>
                  </div>
                </div>
              </Item>

              <Item>
                <div className="flex gap-3">
                  <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3" />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      Vet candidates to your requirements
                    </h4>

                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      Review candidates for the skills and experience your organization needs.
                    </p>
                  </div>
                </div>
              </Item>

              <Item>
                <div className="flex gap-3">
                  <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3" />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      Place staff across 8 destinations
                    </h4>

                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      We support employers in Qatar, Oman, Saudi Arabia, Kuwait, Jordan, UAE, Bahrain, and Lebanon.
                    </p>
                  </div>
                </div>
              </Item>
            </Stagger>

            {/* CTA */}
            <Reveal>
              <a
                href="/contact/"
                className="mt-8 inline-flex items-center gap-2 rounded-lg border bg-background px-4 py-2.5 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
              >
                Discuss your staffing needs
                <ArrowUpRight className="size-4" />
              </a>
            </Reveal>
          </div>
        </Reveal>

        <Reveal variant="slideRight">
          <ProductGlobe />
        </Reveal>
      </div>
    </Section>
  )
}
