"use client"

import type { CSSProperties } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRight, CheckCircle2, Play } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { heroContent } from "@/lib/home-content"

import { HeroBackground } from "./hero-background"
import { pressable } from "./motion"

// Stagger step for the CSS entrance animation (70ms each)
const step = (i: number) => ({ "--i": i }) as CSSProperties

export function Hero() {
  return (
    <section id="home" className="relative isolate overflow-hidden">
      <HeroBackground />

      <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8 lg:pt-36">
        <div className="mx-auto max-w-4xl text-center">
          <div className="hero-in" style={step(0)}>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background/70 px-3.5 py-1.5 text-xs font-medium shadow-xs backdrop-blur">
              <span className="size-1.5 rounded-full bg-primary" />
              {heroContent.badge}
            </span>
          </div>

          <h1
            className="hero-in text-balance text-4xl font-medium leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-6xl"
            style={step(1)}
          >
            {heroContent.title}
            <br />
            <span className="text-primary">{heroContent.titleAccent}</span>
          </h1>

          <p
            className="hero-in mx-auto mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg"
            style={step(2)}
          >
            {heroContent.description}
          </p>

          <div
            className="hero-in mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={step(3)}
          >
            <motion.div {...pressable}>
              <Link
                href={heroContent.primaryCta.href}
                className={`${buttonVariants({ size: "lg" })} h-11 gap-2 px-6 shadow-lg shadow-foreground/10`}
              >
                {heroContent.primaryCta.label}
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>

            <motion.div {...pressable}>
              <Link
                href={heroContent.secondaryCta.href}
                className={`${buttonVariants({ size: "lg", variant: "outline" })} h-11 gap-2 border-foreground/15 bg-background px-6 shadow-sm hover:border-foreground/25 hover:bg-muted`}
              >
                <Play className="size-4 fill-current" />
                {heroContent.secondaryCta.label}
              </Link>
            </motion.div>
          </div>

          <ul className="hero-in mt-6 flex flex-wrap items-center justify-center gap-2" style={step(4)}>
            {heroContent.highlights.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur"
              >
                <CheckCircle2 className="size-3.5 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Banner */}
        <div className="hero-in mx-auto mt-12 max-w-7xl pb-20 sm:mt-14 sm:pb-24" style={step(6)}>
          <div className="overflow-hidden rounded-2xl border bg-muted/20 shadow-2xl ring-1 ring-foreground/5">
            <img
              src={heroContent.image.src}
              alt={heroContent.image.alt}
              className="block aspect-[4/3] w-full object-cover sm:aspect-[21/9]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
