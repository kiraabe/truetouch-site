"use client"

import { useEffect, useState, type CSSProperties, type TransitionEvent } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRight, ChevronLeft, ChevronRight, CheckCircle2, Play, Star } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { heroContent } from "@/lib/home-content"

import { pressable } from "./motion"

// Stagger step for the CSS entrance animation (70ms each)
const step = (i: number) => ({ "--i": i }) as CSSProperties

const SLIDE_INTERVAL_MS = 6000

export function Hero() {
  const { slides } = heroContent
  const count = slides.length
  // Track holds a copy of the last slide before the first and the first after the last,
  // so wrapping in either direction slides forward or back instead of jumping.
  const frames = [slides[count - 1], ...slides, slides[0]]
  const [pos, setPos] = useState(1)
  const [animate, setAnimate] = useState(true)
  const active = (pos - 1 + count) % count

  useEffect(() => {
    const id = setInterval(() => {
      setAnimate(true)
      setPos((p) => p + 1)
    }, SLIDE_INTERVAL_MS)
    return () => clearInterval(id)
  }, [count])

  const go = (delta: number) => {
    setAnimate(true)
    setPos((p) => Math.max(0, Math.min(count + 1, p + delta)))
  }

  const handleTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return
    if (pos === 0 || pos === count + 1) {
      setAnimate(false)
      setPos(pos === 0 ? count : 1)
    }
  }

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[90svh] items-center overflow-hidden bg-neutral-950 text-white"
    >
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <div
          onTransitionEnd={handleTransitionEnd}
          className={`flex h-full ease-in-out motion-reduce:transition-none ${animate ? "transition-transform duration-1000" : ""}`}
          style={{
            width: `${frames.length * 100}%`,
            transform: `translate3d(-${pos * (100 / frames.length)}%, 0, 0)`,
          }}
        >
          {frames.map((slide, i) => (
            <img
              key={i}
              src={slide.src}
              alt={i === pos ? slide.alt : ""}
              aria-hidden={i !== pos}
              className="h-full object-cover"
              style={{ width: `${100 / frames.length}%` }}
            />
          ))}
        </div>
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-neutral-950/75 via-neutral-950/60 to-neutral-950/85" />

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous slide"
        className="absolute start-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur transition-colors hover:bg-white/20 sm:start-6"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next slide"
        className="absolute end-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur transition-colors hover:bg-white/20 sm:end-6"
      >
        <ChevronRight className="size-5" />
      </button>
      <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2">
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => {
              setAnimate(true)
              setPos(i + 1)
            }}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === active}
            className={`h-1.5 rounded-full transition-all ${i === active ? "w-6 bg-[#A9C731]" : "w-1.5 bg-white/50 hover:bg-white/80"}`}
          />
        ))}
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-32 sm:px-6 sm:py-36 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="hero-in" style={step(0)}>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur">
              <Star className="size-3.5 fill-[#A9C731] text-[#A9C731]" />
              {heroContent.badge}
            </span>
          </div>

          <h1
            className="hero-in text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-6xl"
            style={step(1)}
          >
            {heroContent.title}
            <br />
            <span className="text-[#A9C731]">{heroContent.titleAccent}</span>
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
                <CheckCircle2 className="size-3.5 text-[#A9C731]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
