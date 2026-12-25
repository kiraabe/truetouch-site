"use client"

import { ArrowUpRight, Check } from "lucide-react"
import { useLocalization } from "@/lib/localization"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Item, Reveal, Stagger } from "./motion"
import { DefaultShowcaseGlobe } from "./product-globe"

export function Product() {
  const { t } = useLocalization()

  return (
    <Section
      id="product"
      className="relative overflow-hidden border-t bg-[#F0F9F8] pt-16 dark:bg-background text-foreground sm:pt-24 lg:pt-28"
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
            <p className="text-base leading-7 text-muted-foreground">
              {t("We focus on the skills, experience, and role requirements you set, with clear support throughout the recruitment process.")}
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
                      {t("Source across Asia and Africa")}
                    </h4>

                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {t("Reach a broad pool of skilled professionals for your open roles.")}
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
                      {t("Vet candidates to your requirements")}
                    </h4>

                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {t("Review candidates for the skills and experience your organization needs.")}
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
                      {t("Place staff across 8 destinations")}
                    </h4>

                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {t("We support employers in Qatar, Oman, Saudi Arabia, Kuwait, Jordan, UAE, Bahrain, and Lebanon.")}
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
                {t("Discuss your staffing needs")}
                <ArrowUpRight className="size-4" />
              </a>
            </Reveal>
          </div>
        </Reveal>

        <Reveal variant="slideRight">
          <DefaultShowcaseGlobe />
        </Reveal>
      </div>
    </Section>
  )
}
