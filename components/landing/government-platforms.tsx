"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Landmark } from "lucide-react"

import { governmentContent } from "@/lib/home-content"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Reveal } from "./motion"

const SPEED_PX_PER_SECOND = 40

export function GovernmentPlatforms() {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const firstSequenceRef = useRef<HTMLUListElement>(null)
  const offsetRef = useRef(0)
  const pausedRef = useRef(false)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [sequenceWidth, setSequenceWidth] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const viewport = viewportRef.current
    const first = firstSequenceRef.current
    if (!viewport || !first) return

    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const measure = () => {
      setViewportWidth(viewport.getBoundingClientRect().width)
      setSequenceWidth(first.getBoundingClientRect().width)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(first)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track || !sequenceWidth || reduceMotion) return

    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const elapsed = now - last
      last = now
      if (!pausedRef.current) {
        offsetRef.current = (offsetRef.current + (SPEED_PX_PER_SECOND * elapsed) / 1000) % sequenceWidth
      }
      track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [sequenceWidth, reduceMotion])

  // Enough sequences to cover the viewport plus one sequence of travel
  const copies = reduceMotion
    ? 1
    : sequenceWidth
      ? Math.max(2, Math.ceil(viewportWidth / sequenceWidth) + 1)
      : 2

  return (
    <Section id="government-platforms" className="border-t py-20 sm:py-24">
      <Reveal>
        <SectionHeading
          eyebrow={governmentContent.eyebrow}
          title={governmentContent.title}
          description={governmentContent.description}
        />
      </Reveal>

      <div
        ref={viewportRef}
        onMouseEnter={() => (pausedRef.current = true)}
        onMouseLeave={() => (pausedRef.current = false)}
        className={`mt-16 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${
          reduceMotion ? "overflow-x-auto" : "overflow-hidden"
        }`}
      >
        <div ref={trackRef} className="flex w-max will-change-transform">
          {Array.from({ length: copies }, (_, copy) => (
            <ul
              key={copy}
              ref={copy === 0 ? firstSequenceRef : undefined}
              aria-hidden={copy > 0}
              className="flex shrink-0 gap-4 pe-4"
            >
              {governmentContent.platforms.map((platform) => (
                <li key={platform.name} className="w-64 shrink-0 sm:w-72">
                  <a
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={copy > 0 ? -1 : undefined}
                    className="group flex h-full flex-col items-center rounded-2xl border bg-card p-6 text-center shadow-xs transition-colors hover:bg-muted/30"
                  >
                    {/* White plate keeps official logos legible in dark mode */}
                    <div className="flex h-24 w-full items-center justify-center rounded-xl border bg-white p-4">
                      {platform.logo ? (
                        <img src={platform.logo} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <Landmark className="size-10 text-neutral-500" aria-hidden />
                      )}
                    </div>
                    <h3 className="mt-5 text-sm font-semibold">{platform.name}</h3>
                    <p className="mt-2 flex-1 text-xs leading-5 text-muted-foreground">{platform.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                      Visit website
                      <ArrowUpRight className="size-4" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </Section>
  )
}
