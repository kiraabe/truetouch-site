import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import CTA from "@/components/shadcn-space/blocks/cta-01/cta"
import { About } from "@/components/landing/about"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import { Product } from "@/components/landing/product"
import { Team } from "@/components/landing/team"
import { Testimonials } from "@/components/landing/testimonials"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about TrueTouch Foreign Employment and the people and partners who support employers and candidates.",
}

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b pt-28 sm:pt-32">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(169,199,49,0.14),transparent_55%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 sm:px-6 md:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:pb-24">
          <div className="hero-in max-w-2xl">
            <h1 className="text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Let’s talk about your hiring needs
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Get in touch with TrueTouch Foreign Employment and find the right recruitment support for your home or business.
            </p>
            <Link href="/contact/" className={`${buttonVariants({ size: "lg" })} mt-8 h-11 gap-2 px-6`}>
              Talk to our team
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="hero-in" style={{ animationDelay: "100ms" }}>
            <Image
              src="/images/hero.jpg"
              alt="A domestic worker in a home setting"
              width={1200}
              height={900}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="aspect-[4/3] w-full rounded-3xl border object-cover shadow-lg"
              priority
            />
          </div>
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
