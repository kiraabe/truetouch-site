"use client"

import * as React from "react"
import createGlobe, { type Arc, type Marker } from "cobe"
import { useInView, useReducedMotion } from "motion/react"

import { useTheme } from "@/components/ui/theme-provider"
import { useLocalization } from "@/lib/localization"
import { cn } from "@/lib/utils"

const globeSize = 520
const locations = {
  ethiopia: [9.03, 38.74] as [number, number],
  qatar: [25.2854, 51.531] as [number, number],
  oman: [23.588, 58.3829] as [number, number],
  saudiArabia: [24.7136, 46.6753] as [number, number],
  kuwait: [29.3759, 47.9774] as [number, number],
  jordan: [31.9539, 35.9106] as [number, number],
  uae: [25.2048, 55.2708] as [number, number],
  bahrain: [26.2285, 50.586] as [number, number],
  lebanon: [33.8938, 35.5018] as [number, number],
}

const markers = [
  { id: "ethiopia", label: "ETHIOPIA", location: locations.ethiopia, size: 0.07 },
  { id: "qatar", label: "QATAR", location: locations.qatar, size: 0.045 },
  { id: "oman", label: "OMAN", location: locations.oman, size: 0.045 },
  { id: "saudi-arabia", label: "SAUDI ARABIA", location: locations.saudiArabia, size: 0.045 },
  { id: "kuwait", label: "KUWAIT", location: locations.kuwait, size: 0.045 },
  { id: "jordan", label: "JORDAN", location: locations.jordan, size: 0.045 },
  { id: "uae", label: "UAE", location: locations.uae, size: 0.045 },
  { id: "bahrain", label: "BAHRAIN", location: locations.bahrain, size: 0.045 },
  { id: "lebanon", label: "LEBANON", location: locations.lebanon, size: 0.045 },
] satisfies (Marker & { id: string; label: string })[]

const arcs = [
  { id: "ethiopia-qatar", from: locations.ethiopia, to: locations.qatar },
  { id: "ethiopia-oman", from: locations.ethiopia, to: locations.oman },
  { id: "ethiopia-saudi-arabia", from: locations.ethiopia, to: locations.saudiArabia },
  { id: "ethiopia-kuwait", from: locations.ethiopia, to: locations.kuwait },
  { id: "ethiopia-jordan", from: locations.ethiopia, to: locations.jordan },
  { id: "ethiopia-uae", from: locations.ethiopia, to: locations.uae },
  { id: "ethiopia-bahrain", from: locations.ethiopia, to: locations.bahrain },
  { id: "ethiopia-lebanon", from: locations.ethiopia, to: locations.lebanon },
] satisfies Arc[]

const markerLabelOffsets: Record<string, { x: number; y: number }> = {
  ethiopia: { x: -170, y: 70 },
  qatar: { x: 105, y: 70 },
  oman: { x: 145, y: 0 },
  "saudi-arabia": { x: -120, y: 0 },
  kuwait: { x: -100, y: 120 },
  jordan: { x: 15, y: 150 },
  uae: { x: 140, y: 125 },
  bahrain: { x: 165, y: 60 },
  lebanon: { x: -100, y: 180 },
}

const colorPattern = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i

function cssColor(name: `--${string}`): [number, number, number] {
  const probe = document.createElement("span")
  probe.style.color = `var(${name})`
  probe.style.position = "fixed"
  probe.style.visibility = "hidden"
  document.body.appendChild(probe)
  const match = getComputedStyle(probe).color.match(colorPattern)
  probe.remove()
  return match
    ? [Number(match[1]) / 255, Number(match[2]) / 255, Number(match[3]) / 255]
    : [0.5, 0.5, 0.5]
}

function labelStyle(id: string): React.CSSProperties {
  const offset = markerLabelOffsets[id]
  return {
    position: "absolute",
    positionAnchor: `--cobe-${id}`,
    top: "anchor(center)",
    left: "anchor(center)",
    opacity: `var(--cobe-visible-${id}, 0)`,
    filter: `blur(calc((1 - var(--cobe-visible-${id}, 0)) * 8px))`,
    transform: "translate(calc(-50% + var(--label-x)), calc(-50% + var(--label-y)))",
    transition: "opacity 0.3s ease, filter 0.3s ease",
    ["--label-x" as string]: `${((offset.x / globeSize) * 100).toFixed(2)}cqw`,
    ["--label-y" as string]: `${((offset.y / globeSize) * 100).toFixed(2)}cqw`,
  } as React.CSSProperties
}

function leaderStyle(id: string): React.CSSProperties {
  const offset = markerLabelOffsets[id]
  const length = Math.hypot(offset.x, offset.y)
  const angle = Math.atan2(offset.y, offset.x) * (180 / Math.PI)
  return {
    position: "absolute",
    positionAnchor: `--cobe-${id}`,
    top: "anchor(center)",
    left: "anchor(center)",
    width: "var(--leader-length)",
    height: "1px",
    opacity: `var(--cobe-visible-${id}, 0)`,
    transform: "rotate(var(--leader-angle))",
    transformOrigin: "left center",
    transition: "opacity 0.3s ease",
    ["--leader-length" as string]: `${((length / globeSize) * 100).toFixed(2)}cqw`,
    ["--leader-angle" as string]: `${angle.toFixed(2)}deg`,
  } as React.CSSProperties
}

type GlobeHandle = { update: (state: object) => void; destroy: () => void }

export function ProductGlobe({ className }: { className?: string }) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const inView = useInView(rootRef, { once: false, margin: "120px" })
  const reduceMotion = useReducedMotion()
  const { theme } = useTheme()
  const { t } = useLocalization()
  const [systemDark, setSystemDark] = React.useState(false)
  const phiRef = React.useRef(0)
  const pointerRef = React.useRef<{ x: number; y: number } | null>(null)
  const dragRef = React.useRef({ phi: 0, theta: 0 })
  const offsetRef = React.useRef({ phi: 0, theta: 0 })
  const velocityRef = React.useRef({ phi: 0, theta: 0 })
  const lastPointerRef = React.useRef<{ x: number; y: number; time: number } | null>(null)
  const pausedRef = React.useRef(false)
  const isDark = theme === "dark" || (theme === "system" && systemDark)

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const update = () => setSystemDark(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  const onPointerDown = React.useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    pointerRef.current = { x: event.clientX, y: event.clientY }
    lastPointerRef.current = { x: event.clientX, y: event.clientY, time: Date.now() }
    pausedRef.current = true
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing"
  }, [])

  React.useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (!pointerRef.current) return
      const deltaX = event.clientX - pointerRef.current.x
      const deltaY = event.clientY - pointerRef.current.y
      dragRef.current = { phi: deltaX / 300, theta: deltaY / 1000 }
      const previous = lastPointerRef.current
      const now = Date.now()
      if (previous) {
        const elapsed = Math.max(now - previous.time, 1)
        velocityRef.current = {
          phi: Math.max(-0.15, Math.min(0.15, ((event.clientX - previous.x) / elapsed) * 0.3)),
          theta: Math.max(-0.15, Math.min(0.15, ((event.clientY - previous.y) / elapsed) * 0.08)),
        }
      }
      lastPointerRef.current = { x: event.clientX, y: event.clientY, time: now }
    }
    const onPointerUp = () => {
      if (pointerRef.current) {
        offsetRef.current.phi += dragRef.current.phi
        offsetRef.current.theta += dragRef.current.theta
      }
      pointerRef.current = null
      lastPointerRef.current = null
      dragRef.current = { phi: 0, theta: 0 }
      pausedRef.current = false
      if (canvasRef.current) canvasRef.current.style.cursor = "grab"
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("pointerup", onPointerUp, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
    }
  }, [])

  React.useEffect(() => {
    if (!canvasRef.current || !inView) return
    const canvas = canvasRef.current
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.8 : 2)
    const readColor = (name: `--${string}`) => cssColor(name)
    const saturate = (color: [number, number, number], amount: number) => {
      const luminance = 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]
      return color.map((channel) => Math.min(1, Math.max(0, luminance + (channel - luminance) * amount))) as [number, number, number]
    }
    const card = readColor("--card")
    const muted = readColor("--muted")
    const baseColor: [number, number, number] = isDark
      ? [card[0] * 0.52 + 0.03, card[1] * 0.55 + 0.05, Math.min(0.96, card[2] * 0.6 + 0.1)]
      : [0.98, 0.97, 0.95]
    const markerColor: [number, number, number] = isDark ? saturate(readColor("--chart-3"), 1.28) : [0.94, 0.52, 0.18]
    const arcColor: [number, number, number] = isDark ? saturate(readColor("--chart-4"), 1.18) : [0.19, 0.48, 0.76]
    const glowColor: [number, number, number] = isDark
      ? muted.map((channel) => Math.min(1, channel * 0.55)) as [number, number, number]
      : [0.94, 0.93, 0.91]
    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: globeSize * 2,
      height: globeSize * 2,
      phi: phiRef.current + offsetRef.current.phi,
      theta: 0.25 + offsetRef.current.theta,
      dark: isDark ? 1 : 0,
      diffuse: 1.5,
      mapSamples: 16000,
      mapBrightness: isDark ? 6.8 : 6,
      baseColor,
      markerColor,
      glowColor,
      scale: 1,
      offset: [0, 0],
      opacity: isDark ? 0.88 : 0.72,
      markers,
      arcs,
      arcColor,
      arcWidth: 0.5,
      arcHeight: 0.34,
      markerElevation: 0.035,
    }) as unknown as GlobeHandle

    let frame = 0
    const render = () => {
      if (!pausedRef.current) {
        if (!reduceMotion) phiRef.current += 0.003
        offsetRef.current.phi += velocityRef.current.phi
        offsetRef.current.theta += velocityRef.current.theta
        velocityRef.current.phi *= 0.95
        velocityRef.current.theta *= 0.95
      }
      offsetRef.current.theta = Math.max(-0.4, Math.min(0.4, offsetRef.current.theta))
      globe.update({
        phi: phiRef.current + offsetRef.current.phi + dragRef.current.phi,
        theta: 0.25 + offsetRef.current.theta + dragRef.current.theta,
        width: globeSize * 2,
        height: globeSize * 2,
        markers,
        arcs,
      })
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      globe.destroy()
    }
  }, [inView, isDark, reduceMotion])

  return (
    <div ref={rootRef} className={cn("relative mx-auto aspect-square w-full max-w-[520px]", className)} style={{ containerType: "inline-size" }}>
      <canvas
        ref={canvasRef}
        width={globeSize * 2}
        height={globeSize * 2}
        onPointerDown={onPointerDown}
        onPointerEnter={() => {}}
        aria-label={t("Interactive globe showing connections from Ethiopia to Qatar, Oman, Saudi Arabia, Kuwait, Jordan, UAE, Bahrain, and Lebanon")}
        role="img"
        className="relative z-10 block size-full cursor-grab touch-none"
        style={{ contain: "layout paint size" }}
      />
      {markers.map((marker) => (
        <React.Fragment key={marker.id}>
          <span aria-hidden="true" className="pointer-events-none z-10 bg-chart-3 dark:bg-chart-2" style={leaderStyle(marker.id)} />
          <span
            className="pointer-events-none z-20 rounded-sm border border-chart-4/80 bg-chart-3 px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-white shadow-sm sm:text-[10px] dark:border-chart-2/70 dark:bg-chart-2 dark:text-background"
            style={labelStyle(marker.id)}
          >
            {t(marker.label)}
          </span>
        </React.Fragment>
      ))}
    </div>
  )
}
