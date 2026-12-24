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
      <section className="relative isolate overflow-hidden border-b pt-28 sm:pt-32">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(169,199,49,0.14),transparent_55%)]" />
        <div className="hero-in mx-auto max-w-4xl px-4 pb-16 text-center sm:px-6 md:pb-20">
          <h1 className="text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
            Connecting employers with the people they need
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            TrueTouch Foreign Employment supports households and businesses with domestic and professional recruitment, coordinating a clear journey from candidate search to deployment.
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
