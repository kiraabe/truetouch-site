"use client"

import { useEffect, useRef, useState } from "react"

import { governmentContent } from "@/lib/home-content"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Reveal } from "./motion"

const SPEED_PX_PER_SECOND = 40
const logoPlatforms = governmentContent.platforms.filter((platform) => platform.logo)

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
              {logoPlatforms.map((platform) => (
                <li key={platform.name} className="shrink-0">
                  <a
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={platform.name}
                    tabIndex={copy > 0 ? -1 : undefined}
                    className="flex h-48 w-64 items-center justify-center rounded-2xl border bg-white p-8 shadow-xs transition-colors hover:bg-neutral-50 sm:h-56 sm:w-72"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={platform.logo}
                      alt=""
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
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
