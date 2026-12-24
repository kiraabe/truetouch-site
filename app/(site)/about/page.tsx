import type { Metadata } from "next"
import CTA from "@/components/shadcn-space/blocks/cta-01/cta"
import { About } from "@/components/landing/about"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import { Product } from "@/components/landing/product"
import { Team } from "@/components/landing/team"
import { Testimonials } from "@/components/landing/testimonials"

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about TrueTouch Foreign Employment and the people and partners who support employers and candidates.",
}

export default function AboutPage() {
  return (
    <>
      <section className="border-b px-4 pb-12 pt-32 sm:px-6 sm:pt-36 md:pb-16 md:pt-40 lg:px-8">
        <div className="hero-in mx-auto max-w-6xl text-center">
          <h1 className="text-balance text-4xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl lg:text-5xl xl:whitespace-nowrap">
            Connecting employers with talent
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
            Recruitment for households and businesses, from search to deployment.
          </p>
        </div>
      </section>

      <About showStats={false} ctaHref="/contact/" ctaLabel="Speak with our team" />

      <Product />
      <Features />

      <GovernmentPlatforms
        eyebrow="OUR NETWORK"
        title="Our Clients & Partners"
        description="Organizations in our recruitment network help connect employers and candidates across borders."
      />
      <Team />
      <Testimonials sampleFallback={false} />

      <CTA />
    </>
  )
}
