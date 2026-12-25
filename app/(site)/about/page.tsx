import type { Metadata } from "next"
import CTA from "@/components/shadcn-space/blocks/cta-01/cta"
import { About } from "@/components/landing/about"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import { Product } from "@/components/landing/product"
import { Testimonials } from "@/components/landing/testimonials"
import { AboutHero } from "./about-hero"

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about TrueTouch Foreign Employment and the people and partners who support employers and candidates.",
}

export default function AboutPage() {
  return (
    <>
      <AboutHero />

      <About ctaHref="/contact/" ctaLabel="Speak with our team" />

      <Product />
      <Features />

      <GovernmentPlatforms
        eyebrow="OUR NETWORK"
        title="Our Clients & Partners"
        description="Organizations in our recruitment network help connect employers and candidates across borders."
      />
      <Testimonials sampleFallback={false} />

      <CTA />
    </>
  )
}
