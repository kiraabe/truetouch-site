"use client"

import * as React from "react"
import createGlobe from "cobe"
import { useInView, useReducedMotion } from "motion/react"

import { useLocalization } from "@/lib/localization"
import { cn } from "@/lib/utils"

// ---------------------------------------------------------------------------
// Connections: Ethiopia → Gulf and Levant
// ---------------------------------------------------------------------------

type Place = {
  id: string
  location: [number, number]
  label: string
}

const ethiopia: Place = {
  id: "et",
  location: [9.03, 38.74],
  label: "ETHIOPIA",
}

const destinations: Place[] = [
  { id: "qa", location: [25.29, 51.53], label: "QATAR" },
  { id: "om", location: [23.59, 58.41], label: "OMAN" },
  { id: "sa", location: [24.71, 46.68], label: "SAUDI ARABIA" },
  { id: "kw", location: [29.38, 47.99], label: "KUWAIT" },
  { id: "jo", location: [31.95, 35.93], label: "JORDAN" },
  { id: "ae", location: [24.45, 54.38], label: "UAE" },
  { id: "bh", location: [26.23, 50.59], label: "BAHRAIN" },
  { id: "lb", location: [33.89, 35.5], label: "LEBANON" },
]

const places = [ethiopia, ...destinations]

const arcs = destinations.map((d) => ({
  id: `et-${d.id}`,
  from: ethiopia.location,
  to: d.location,
}))

// Label offsets in px (at full size) from each marker, fanned out so names never stack
const labelOffsets: Record<string, [number, number]> = {
  et: [0, 30],
  lb: [-80, -45],
  jo: [-100, -5],
  sa: [-95, 35],
  kw: [60, -70],
  bh: [85, -40],
  qa: [100, -8],
  ae: [100, 24],
  om: [85, 58],
}

// Initial rotation that faces the globe toward the region
const START_PHI = 3.9

const globeConfig = {
  theta: 0.2,
  mapBrightness: 10,
  baseColor: [1, 1, 1] as [number, number, number],
  glowColor: [0.94, 0.93, 0.91] as [number, number, number],
  markerColor: [0.3, 0.45, 0.85] as [number, number, number],
  arcColor: [0.3, 0.45, 0.85] as [number, number, number],
  markerSize: 0.025,
  markerElevation: 0.01,
  opacity: 0.72,
}

const LABEL_COLOR = "#4d73d9"

type CobeGlobeHandle = {
  update: (state: Record<string, unknown>) => void
  destroy: () => void
}

function anchorLabelStyle(id: string): React.CSSProperties {
  const visible = `--cobe-visible-${id}`
  return {
    position: "absolute",
    top: "anchor(center)",
    left: "anchor(center)",
    width: 0,
    height: 0,
    filter: `blur(calc((1 - var(${visible}, 0)) * 8px))`,
    opacity: `var(${visible}, 0)`,
    positionAnchor: `--cobe-${id}`,
    transition: "opacity 0.3s ease, filter 0.3s ease",
  } as React.CSSProperties
}

// ---------------------------------------------------------------------------
// Default showcase globe (interactive COBE + CSS anchor labels)
// ---------------------------------------------------------------------------

export interface DefaultShowcaseGlobeProps {
  className?: string
  globeSize?: number
}

export function DefaultShowcaseGlobe({
  className,
  globeSize = 520,
}: DefaultShowcaseGlobeProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const isInView = useInView(rootRef, { once: false, margin: "120px" })
  const shouldReduceMotion = useReducedMotion()
  const { t } = useLocalization()
  const phiAutoRef = React.useRef(START_PHI)
  const pointerInteracting = React.useRef<{ x: number; y: number } | null>(null)
  const lastPointer = React.useRef<{ x: number; y: number; t: number } | null>(
    null
  )
  const dragOffset = React.useRef({ phi: 0, theta: 0 })
  const velocity = React.useRef({ phi: 0, theta: 0 })
  const phiOffsetRef = React.useRef(0)
  const thetaOffsetRef = React.useRef(0)
  const isPausedRef = React.useRef(false)
  const speedRef = React.useRef(1)
  const bufferSize = globeSize * 2

  const cobeMarkers = React.useMemo(
    () =>
      places.map((p) => ({
        id: p.id,
        location: p.location,
        size: globeConfig.markerSize,
      })),
    []
  )
  const cobeArcs = arcs

  const handlePointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      pointerInteracting.current = { x: e.clientX, y: e.clientY }
      if (canvasRef.current) {
        canvasRef.current.style.cursor = "grabbing"
      }
      isPausedRef.current = true
    },
    []
  )

  const handlePointerMove = React.useCallback((e: PointerEvent) => {
    if (pointerInteracting.current === null) {
      return
    }
    const deltaX = e.clientX - pointerInteracting.current.x
    const deltaY = e.clientY - pointerInteracting.current.y
    dragOffset.current = { phi: deltaX / 300, theta: deltaY / 1000 }

    const now = Date.now()
    if (lastPointer.current) {
      const dt = Math.max(now - lastPointer.current.t, 1)
      const maxVelocity = 0.15
      velocity.current = {
        phi: Math.max(
          -maxVelocity,
          Math.min(
            maxVelocity,
            ((e.clientX - lastPointer.current.x) / dt) * 0.3
          )
        ),
        theta: Math.max(
          -maxVelocity,
          Math.min(
            maxVelocity,
            ((e.clientY - lastPointer.current.y) / dt) * 0.08
          )
        ),
      }
    }
    lastPointer.current = { x: e.clientX, y: e.clientY, t: now }
  }, [])

  const handlePointerUp = React.useCallback(() => {
    if (pointerInteracting.current !== null) {
      phiOffsetRef.current += dragOffset.current.phi
      thetaOffsetRef.current += dragOffset.current.theta
      dragOffset.current = { phi: 0, theta: 0 }
      lastPointer.current = null
    }
    pointerInteracting.current = null
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "grab"
    }
    isPausedRef.current = false
  }, [])

  React.useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("pointerup", handlePointerUp, { passive: true })
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }
  }, [handlePointerMove, handlePointerUp])

  React.useEffect(() => {
    if (!(canvasRef.current && isInView)) {
      return
    }

    const canvas = canvasRef.current
    const logicalSize = bufferSize
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      window.innerWidth < 640 ? 1.8 : 2
    )

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: logicalSize,
      height: logicalSize,
      phi: phiAutoRef.current + phiOffsetRef.current,
      theta: globeConfig.theta + thetaOffsetRef.current,
      dark: 0,
      diffuse: 1.5,
      mapSamples: 16_000,
      mapBrightness: globeConfig.mapBrightness,
      baseColor: globeConfig.baseColor,
      markerColor: globeConfig.markerColor,
      glowColor: globeConfig.glowColor,
      scale: 1,
      offset: [0, 0],
      opacity: globeConfig.opacity,
      markers: cobeMarkers,
      arcs: cobeArcs,
      arcColor: globeConfig.arcColor,
      arcWidth: 0.5,
      arcHeight: 0.25,
      markerElevation: globeConfig.markerElevation,
    } as never) as unknown as CobeGlobeHandle

    let raf = 0
    const tick = () => {
      if (!isPausedRef.current) {
        if (!shouldReduceMotion) {
          phiAutoRef.current += 0.003 * speedRef.current
        }
        if (
          Math.abs(velocity.current.phi) > 0.0001 ||
          Math.abs(velocity.current.theta) > 0.0001
        ) {
          phiOffsetRef.current += velocity.current.phi
          thetaOffsetRef.current += velocity.current.theta
          velocity.current.phi *= 0.95
          velocity.current.theta *= 0.95
        }
        const thetaMin = -0.4
        const thetaMax = 0.4
        if (thetaOffsetRef.current < thetaMin) {
          thetaOffsetRef.current += (thetaMin - thetaOffsetRef.current) * 0.1
        } else if (thetaOffsetRef.current > thetaMax) {
          thetaOffsetRef.current += (thetaMax - thetaOffsetRef.current) * 0.1
        }
      }
      globe.update({
        phi: phiAutoRef.current + phiOffsetRef.current + dragOffset.current.phi,
        theta:
          globeConfig.theta + thetaOffsetRef.current + dragOffset.current.theta,
        width: logicalSize,
        height: logicalSize,
        markers: cobeMarkers,
        arcs: cobeArcs,
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      globe.destroy()
    }
  }, [isInView, cobeMarkers, cobeArcs, bufferSize, shouldReduceMotion])

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[min(100vw-2rem,640px)]",
        className
      )}
      data-slot="default-showcase-globe"
      ref={rootRef}
    >
      <div
        className="relative mx-auto aspect-square w-full"
        style={{ maxWidth: globeSize, containerType: "inline-size" }}
      >
        <canvas
          aria-label={t("Interactive globe showing connections from Ethiopia to Qatar, Oman, Saudi Arabia, Kuwait, Jordan, UAE, Bahrain, and Lebanon")}
          className="relative z-1 block size-full max-h-full max-w-full cursor-grab touch-none"
          height={bufferSize}
          onPointerDown={handlePointerDown}
          onPointerEnter={() => {
            speedRef.current = 0.8
          }}
          onPointerLeave={() => {
            speedRef.current = 1
          }}
          ref={canvasRef}
          role="img"
          style={{ contain: "layout paint size" }}
          width={bufferSize}
        />

        {places.map((p) => {
          const [x, y] = labelOffsets[p.id]
          // Offsets scale with the globe so labels stay on screen on small devices
          const toCqw = (px: number) => `${(px / globeSize) * 100}cqw`
          return (
            <div
              className="pointer-events-none z-3"
              key={p.id}
              style={anchorLabelStyle(p.id)}
            >
              <span
                className="absolute top-0 left-0 block h-px origin-left"
                style={{
                  width: toCqw(Math.hypot(x, y)),
                  transform: `rotate(${Math.atan2(y, x)}rad)`,
                  backgroundColor: LABEL_COLOR,
                }}
              />
              <span
                className="absolute block -translate-x-1/2 -translate-y-1/2 rounded-[3px] px-2 py-1 font-mono text-[10px] whitespace-nowrap text-white uppercase"
                style={{
                  left: toCqw(x),
                  top: toCqw(y),
                  backgroundColor: LABEL_COLOR,
                }}
              >
                {t(p.label)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DefaultShowcaseGlobe
