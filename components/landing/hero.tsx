"use client"

import type { CSSProperties } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRight, CheckCircle2, Play, Star } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { heroContent } from "@/lib/home-content"

import { pressable } from "./motion"

// Stagger step for the CSS entrance animation (70ms each)
const step = (i: number) => ({ "--i": i }) as CSSProperties

export function Hero() {
  return (
    <section
      id="home"
      className="relative isolate flex min-h-[90svh] items-center overflow-hidden bg-neutral-950 text-white"
    >
      <img
        src={heroContent.image.src}
        alt={heroContent.image.alt}
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-neutral-950/75 via-neutral-950/60 to-neutral-950/85" />

      <div className="mx-auto w-full max-w-7xl px-4 py-32 sm:px-6 sm:py-36 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="hero-in" style={step(0)}>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {heroContent.badge}
            </span>
          </div>

          <h1
            className="hero-in text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-6xl"
            style={step(1)}
          >
            {heroContent.title}
            <br />
            <span className="text-amber-300">{heroContent.titleAccent}</span>
          </h1>

          <p
            className="hero-in mx-auto mt-6 max-w-2xl text-pretty text-base leading-7 text-white/80 sm:text-lg"
            style={step(2)}
          >
            {heroContent.description}
          </p>

          <div
            className="hero-in mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={step(3)}
          >
            <motion.div {...pressable}>
              <Link
                href={heroContent.primaryCta.href}
                className={`${buttonVariants({ size: "lg" })} h-11 gap-2 px-6`}
              >
                {heroContent.primaryCta.label}
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>

            <motion.div {...pressable}>
              <Link
                href={heroContent.secondaryCta.href}
                className={`${buttonVariants({ size: "lg", variant: "outline" })} h-11 gap-2 border-white/30 bg-white/10 px-6 text-white backdrop-blur hover:bg-white/20 hover:text-white`}
              >
                <Play className="size-4 fill-current" />
                {heroContent.secondaryCta.label}
              </Link>
            </motion.div>
          </div>

          <ul className="hero-in mt-8 flex flex-wrap items-center justify-center gap-2" style={step(4)}>
            {heroContent.highlights.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85"
              >
                <CheckCircle2 className="size-3.5 text-amber-300" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
