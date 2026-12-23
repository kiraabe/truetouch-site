import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, UsersRound } from "lucide-react"

import { Section } from "./section"
import { Reveal } from "./motion"

const teamRoles = [
  {
    title: "Recruitment guidance",
    image: "/images/team-consultant-1.jpg",
    alt: "Illustrative portrait for recruitment guidance",
  },
  {
    title: "Candidate matching",
    image: "/images/team-consultant-2.png",
    alt: "Illustrative portrait for candidate matching",
  },
  {
    title: "Document support",
    image: "/images/team-consultant-3.jpg",
    alt: "Illustrative portrait for document support",
  },
  {
    title: "Ongoing care",
    image: "/images/team-consultant-4.jpg",
    alt: "Illustrative portrait for ongoing client care",
  },
]

export function Team() {
  return (
    <Section id="team" className="border-t py-20 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16">
        <Reveal className="flex flex-col gap-16 sm:gap-20">
          <div>
            <p className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              Our team
            </p>
            <h2 className="max-w-lg text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
              Meet the people behind your recruitment journey.
            </h2>
          </div>

          <div className="max-w-sm rounded-2xl border bg-muted/50 p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-background text-primary shadow-sm">
                <UsersRound aria-hidden="true" className="size-4" />
              </span>
              <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                Households & businesses
              </span>
            </div>
            <p className="mt-5 text-sm leading-6 text-foreground">
              We help families and businesses understand each step, with clear answers from the first enquiry through to arrival.
            </p>
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-background px-4 py-3">
              <span className="whitespace-nowrap text-base font-semibold tracking-tight">Step by step</span>
              <span className="max-w-24 text-right text-xs leading-4 text-muted-foreground">From enquiry to arrival</span>
            </div>
            <Link
              href="/contact/"
              className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Talk to our team
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-6">
            {teamRoles.map((role) => (
              <article key={role.title}>
                <div className="relative aspect-[0.95] overflow-hidden rounded-2xl bg-muted">
                  <Image
                    src={role.image}
                    alt={role.alt}
                    fill
                    sizes="(min-width: 1024px) 24vw, (min-width: 640px) 40vw, 45vw"
                    className="object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <h3 className="mt-2.5 text-sm font-medium sm:text-base">{role.title}</h3>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Portraits shown for illustration.</p>
        </Reveal>
      </div>
    </Section>
  )
}
