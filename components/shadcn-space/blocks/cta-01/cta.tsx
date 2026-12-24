"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

type CTAProps = {
  className?: string
}

export default function CTA({ className = "" }: CTAProps) {
  return (
    <section id="about-cta" className={`py-8 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-16">
        <div className="relative flex min-h-96 items-center justify-center overflow-hidden rounded-3xl border border-border bg-background px-6 text-foreground">
          <div
            className="hero-in mx-auto flex flex-col items-center gap-6"
            style={{ animationDuration: "1s", animationDelay: "800ms" }}
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <h2 className="text-3xl font-medium md:text-5xl">LET’S WORK TOGETHER</h2>
              <p className="mx-auto max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                Looking for the right people? Tell us about your staffing needs and our team will help you understand the next steps.
              </p>
            </div>
            <Link
              href="/contact/"
              className={buttonVariants({
                size: "lg",
                className: "group relative h-12 w-fit overflow-hidden rounded-full bg-primary ps-6 pe-14 text-sm font-medium transition-all duration-500 hover:bg-primary/80 hover:ps-14 hover:pe-6",
              })}
            >
              <span className="relative z-10 transition-all duration-500">Let’s work together</span>
              <span className="absolute right-1 flex size-10 items-center justify-center rounded-full bg-background text-foreground transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45">
                <ArrowUpRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
