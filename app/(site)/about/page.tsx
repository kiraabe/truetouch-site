import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import { About } from "@/components/landing/about"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import { Reveal } from "@/components/landing/motion"
import { Product } from "@/components/landing/product"
import { Section } from "@/components/landing/section"
import { SectionHeading } from "@/components/landing/section-heading"
import { Team } from "@/components/landing/team"
import { Testimonials } from "@/components/landing/testimonials"
import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about TrueTouch Foreign Employment, our recruitment services, process, and the people who support employers and candidates.",
}

const recruitmentSteps = [
  {
    title: "Candidate Identification",
    description: "We identify candidates whose experience aligns with the employer’s role requirements.",
  },
  {
    title: "Interviews & Selection",
    description: "Employers meet shortlisted candidates and choose the best fit for their team.",
  },
  {
    title: "Employer Approval",
    description: "The employer confirms their preferred candidate and the agreed terms.",
  },
  {
    title: "Documentation & Deployment",
    description: "We coordinate required documents and travel arrangements through deployment.",
  },
]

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

      <Section id="how-it-works" className="scroll-mt-24 border-t py-20 sm:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="HOW IT WORKS"
            title="Our Recruitment Process"
            description="From our base in Ethiopia, we coordinate each stage with candidates and international employers. Requirements and timelines can vary by role and destination."
          />
        </Reveal>
        <div className="mt-12 overflow-x-auto pb-3 lg:overflow-visible">
          <ol aria-label="Recruitment process" className="flex w-max items-stretch lg:w-full">
            {recruitmentSteps.map(({ title, description }, index) => (
              <li
                key={title}
                className={`relative aspect-[320/220] w-[320px] shrink-0 ${index > 0 ? "-ms-[60px]" : ""} lg:w-auto lg:flex-[0_0_29.01%] lg:[&+li]:-ms-[5.35%]`}
                style={{ zIndex: recruitmentSteps.length - index }}
              >
                <svg
                  viewBox="0 0 320 220"
                  preserveAspectRatio="none"
                  className="absolute inset-0 size-full overflow-visible text-foreground/70"
                  aria-hidden="true"
                >
                  <path
                    d={index === 0
                      ? "M1 1H260V56C260 26 319 26 319 90C319 154 260 154 260 124V219H1Z"
                      : index === recruitmentSteps.length - 1
                        ? "M1 1H319V219H1V124C61 154 61 26 1 56Z"
                        : "M1 1H260V56C260 26 319 26 319 90C319 154 260 154 260 124V219H1V124C61 154 61 26 1 56Z"}
                    fill="var(--background)"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div className={`absolute inset-y-0 flex flex-col justify-center text-center ${index === 0 ? "start-0 w-[81.25%]" : index === recruitmentSteps.length - 1 ? "start-[18.75%] w-[81.25%]" : "start-[18.75%] w-[62.5%]"}`}>
                  <h3 className="text-lg font-semibold leading-snug tracking-tight sm:text-xl">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <GovernmentPlatforms
        eyebrow="OUR NETWORK"
        title="Our Clients & Partners"
        description="Organizations in our recruitment network help connect employers and candidates across borders."
      />
      <Team />
      <Testimonials sampleFallback={false} />

      <Section className="border-t py-16 sm:py-20">
        <Reveal className="relative overflow-hidden rounded-3xl bg-neutral-950 px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(169,199,49,0.28),transparent_55%)]" aria-hidden="true" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium tracking-[0.14em] text-[#C7E35B]">LET’S WORK TOGETHER</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Looking for the right people?</h2>
              <p className="mt-4 text-sm leading-7 text-white/70 sm:text-base">
                Tell us about your staffing needs. Our team will help you understand the next steps.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/contact/" className={`${buttonVariants({ size: "lg" })} h-11 gap-2 bg-[#A9C731] px-6 text-neutral-950 hover:bg-[#b9d743]`}>
                Contact TrueTouch
                <ArrowUpRight className="size-4" />
              </Link>
              <a href={`mailto:${siteConfig.contact.email}`} className="inline-flex h-11 items-center justify-center rounded-lg border border-white/25 px-5 text-sm font-medium transition-colors hover:bg-white/10">
                {siteConfig.contact.email}
              </a>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  )
}
