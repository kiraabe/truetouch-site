"use client"

import * as React from "react"
import createGlobe from "cobe"
import { useInView, useReducedMotion } from "motion/react"

import { useTheme } from "@/components/ui/theme-provider"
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

const demoConfig = {
  theta: 0.25,
  dark: 0,
  mapBrightness: 6,
  baseColor: [0.98, 0.97, 0.95] as [number, number, number],
  markerColor: [0.94, 0.52, 0.18] as [number, number, number],
  arcColor: [0.19, 0.48, 0.76] as [number, number, number],
  markerSize: 0.045,
  markerElevation: 0.035,
}

// ---------------------------------------------------------------------------
// Theme → RGB for the WebGL globe (dark mode only; light matches the default demo look)
// ---------------------------------------------------------------------------

const CSS_RGB_RE = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i

function probeCssColorToRgb01(color: string): [number, number, number] {
  if (typeof document === "undefined") {
    return [0.5, 0.5, 0.5]
  }
  const el = document.createElement("div")
  el.style.color = color
  el.style.position = "fixed"
  el.style.left = "0"
  el.style.top = "0"
  el.style.opacity = "0"
  el.style.pointerEvents = "none"
  document.body.appendChild(el)
  const rgb = getComputedStyle(el).color
  document.body.removeChild(el)
  const m = rgb.match(CSS_RGB_RE)
  if (!m) {
    return [0.5, 0.5, 0.5]
  }
  return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255]
}

function cssVarTriplet(name: `--${string}`): [number, number, number] {
  return probeCssColorToRgb01(`var(${name})`)
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

function saturateRgb(
  rgb: [number, number, number],
  amount: number
): [number, number, number] {
  const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
  return [
    clamp01(lum + (rgb[0] - lum) * amount),
    clamp01(lum + (rgb[1] - lum) * amount),
    clamp01(lum + (rgb[2] - lum) * amount),
  ]
}

function useResolvedIsDark(): boolean {
  const { theme } = useTheme()
  const [systemDark, setSystemDark] = React.useState(false)

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const update = () => setSystemDark(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  return theme === "dark" || (theme === "system" && systemDark)
}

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
  const isDark = useResolvedIsDark()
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
        size: demoConfig.markerSize,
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

    let baseColor: [number, number, number]
    let markerColor: [number, number, number]
    let arcColor: [number, number, number]
    let glowColor: [number, number, number]
    let dark: number
    let mapBrightness: number
    let opacity: number

    if (isDark) {
      const cardRgb = cssVarTriplet("--card")
      const mutedRgb = cssVarTriplet("--muted")
      baseColor = [
        cardRgb[0] * 0.52 + 0.03,
        cardRgb[1] * 0.55 + 0.05,
        Math.min(0.96, cardRgb[2] * 0.6 + 0.1),
      ]
      markerColor = saturateRgb(cssVarTriplet("--chart-3"), 1.28)
      arcColor = saturateRgb(cssVarTriplet("--chart-4"), 1.18)
      glowColor = mutedRgb.map((c) => Math.min(1, c * 0.55)) as [
        number,
        number,
        number,
      ]
      dark = 1
      mapBrightness = 6.8
      opacity = 0.88
    } else {
      baseColor = demoConfig.baseColor
      markerColor = demoConfig.markerColor
      arcColor = demoConfig.arcColor
      glowColor = [0.94, 0.93, 0.91]
      dark = demoConfig.dark
      mapBrightness = demoConfig.mapBrightness
      opacity = 0.72
    }

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: logicalSize,
      height: logicalSize,
      phi: phiAutoRef.current + phiOffsetRef.current,
      theta: demoConfig.theta + thetaOffsetRef.current,
      dark,
      diffuse: 1.5,
      mapSamples: 16_000,
      mapBrightness,
      baseColor,
      markerColor,
      glowColor,
      scale: 1,
      offset: [0, 0],
      opacity,
      markers: cobeMarkers,
      arcs: cobeArcs,
      arcColor,
      arcWidth: 0.5,
      arcHeight: 0.25,
      markerElevation: demoConfig.markerElevation,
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
          demoConfig.theta + thetaOffsetRef.current + dragOffset.current.theta,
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
  }, [isInView, cobeMarkers, cobeArcs, bufferSize, shouldReduceMotion, isDark])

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
                className="absolute top-0 left-0 block h-px origin-left bg-chart-3 dark:bg-chart-2"
                style={{
                  width: toCqw(Math.hypot(x, y)),
                  transform: `rotate(${Math.atan2(y, x)}rad)`,
                }}
              />
              <span
                className="absolute block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-sm border border-chart-4/80 bg-chart-3 px-2 py-1 font-mono text-[9px] text-white uppercase tracking-wide shadow-sm sm:text-[10px] dark:border-chart-2/70 dark:bg-chart-2 dark:text-background"
                style={{ left: toCqw(x), top: toCqw(y) }}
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
