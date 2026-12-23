"use client"

import * as React from "react"
import { Select } from "@base-ui/react/select"
import { MotionConfig, motion, type Transition } from "motion/react"
import { Google_Sans } from "next/font/google"
import { ArrowRight, ArrowUpRight, Check, ChevronDown, CircleCheck, CircleX, Clock, Mail, MapPin, Phone, Video } from "lucide-react"

import { ApiError, submitContact } from "@/lib/api"
import { siteConfig } from "@/lib/site-config"

const font = Google_Sans({ subsets: ["latin"], weight: "variable", adjustFontFallback: false })

// Placeholders are shown until the real details are set in lib/site-config.ts.
const email = siteConfig.contact.email || "email@example.com"
const phone = siteConfig.contact.phone || "+966 00 000 0000"
const address = siteConfig.contact.address || "Your office address, Riyadh"
const videoCallUrl = ""
const directionsUrl = siteConfig.contact.address
  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.contact.address)}`
  : "#"

const loop = (delay: number): Transition => ({ duration: 0.9, ease: "easeInOut", delay, repeat: Infinity, repeatDelay: 2 })

const channels = [
  {
    label: "Email",
    value: email,
    href: siteConfig.contact.email ? `mailto:${email}` : "#",
    icon: Mail,
    animate: { y: [0, -3, 0] },
    transition: loop(0),
  },
  {
    label: "Phone",
    value: phone,
    href: siteConfig.contact.phone ? `tel:${phone.replace(/\s+/g, "")}` : "#",
    icon: Phone,
    animate: { rotate: [0, -15, 12, -8, 6, 0] },
    transition: loop(0.6),
  },
  {
    label: "Video call",
    value: "Book a 30 minute call",
    href: videoCallUrl || "#",
    icon: Video,
    animate: { scale: [1, 1.2, 1] },
    transition: loop(1.2),
  },
]

const reasons = ["Start a project", "Ask a question", "Get support", "Partner with us"]

const card = "rounded-3xl border border-gray-200 bg-white dark:border-border dark:bg-card"
const muted = "text-gray-600 dark:text-muted-foreground"
const control =
  "w-full rounded-lg border border-gray-200 bg-transparent px-3 text-base outline-none transition-[color,box-shadow,border-color] placeholder:text-gray-600 focus-visible:border-gray-400 focus-visible:ring-3 focus-visible:ring-gray-400/50 md:text-sm dark:border-input dark:placeholder:text-muted-foreground"

type Toast = { ok: boolean; title: string; text: string }

function Field({ name, label, optional, ...props }: { name: string; label: string; optional?: boolean } & React.ComponentProps<"input">) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`contact-${name}`} className="flex items-center gap-2 text-sm leading-none font-medium">
        {label}
        {optional && <span className={`font-normal ${muted}`}>(optional)</span>}
      </label>
      <input id={`contact-${name}`} name={name} required={!optional} className={`${control} h-10`} {...props} />
    </div>
  )
}

function MapArt() {
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
      <g className="fill-[#cbede9] dark:fill-teal-950">
        <rect x="36" y="24" width="84" height="52" rx="10" />
        <rect x="276" y="138" width="70" height="44" rx="10" />
      </g>
      <path d="M0 141C60 122 120 166 190 146S290 88 350 88S385 91 400 94" fill="none" strokeWidth="18" className="stroke-[#c6d9f7] dark:stroke-blue-950" />
      <g fill="none" className="stroke-white dark:stroke-neutral-700">
        <path strokeWidth="8" d="M0 92H400M0 46L400 18M140 0L170 200M258 0L236 200M60 92L34 200M340 0L382 92" />
        <path strokeWidth="3" d="M168 62H400M0 128H141M84 0V92M300 92V200" />
      </g>
    </svg>
  )
}

export function ContactSection() {
  const [sending, setSending] = React.useState(false)
  const [toast, setToast] = React.useState<Toast | null>(null)

  React.useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    const form = event.currentTarget
    const data = new FormData(form)
    const field = (key: string) => String(data.get(key) ?? "").trim()
    const company = field("company")

    setSending(true)
    setToast(null)
    try {
      await submitContact({
        name: field("name"),
        email: field("email"),
        phone: field("phone"),
        subject: field("reason"),
        message: company ? `Company: ${company}\n\n${field("message")}` : field("message"),
        website: field("website"),
      })
      form.reset()
      setToast({ ok: true, title: "Message sent!", text: "We will get back to you within one business day." })
    } catch (error) {
      const tooMany = error instanceof ApiError && error.status === 429
      setToast({
        ok: false,
        title: "Message not sent",
        text: tooMany ? "Too many messages. Please try again later." : "Please check the form and try again.",
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <section id="contact" className={`${font.className} bg-white py-10 text-gray-950 sm:py-16 lg:py-20 dark:bg-background dark:text-foreground`}>
        <div className="mx-auto w-full max-w-7xl px-4 lg:px-8 xl:px-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col items-start gap-5">
              <span className="inline-flex h-7.5 items-center gap-2 rounded-full border border-gray-200 px-3 text-sm dark:border-border">
                <span aria-hidden="true" className="size-2 rounded-full bg-blue-500" />
                Contact
              </span>
              <h2 className="text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl lg:text-5xl">
                <span className="block">Every message</span>
                <span className="relative isolate mt-2 inline-block px-3 text-white">
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 origin-left rounded-lg bg-blue-500"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: "easeInOut" }}
                  />
                  starts with hello.
                </span>
              </h2>
            </div>
            <p className={`max-w-80 text-sm lg:text-base ${muted}`}>
              Have a project in mind or just curious? Tell us a little about yourself and we will get back to you within one business day.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[1.53fr_1fr]">
            <form onSubmit={onSubmit} className={`${card} flex min-w-0 flex-col gap-4 p-6 sm:p-8`}>
              <h3 className="text-2xl font-semibold tracking-tight">Send us a message</h3>

              <div className="flex flex-col gap-2">
                <label id="contact-reason-label" className="text-sm leading-none font-medium">
                  I would like to
                </label>
                <Select.Root name="reason" defaultValue={reasons[0]}>
                  <Select.Trigger aria-labelledby="contact-reason-label" className={`${control} flex h-10 cursor-default items-center justify-between !text-sm select-none`}>
                    <Select.Value />
                    <ChevronDown className={`size-4 ${muted}`} />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner className="z-50 outline-none" sideOffset={4}>
                      <Select.Popup className={`${font.className} w-(--anchor-width) min-w-(--anchor-width) origin-(--transform-origin) rounded-lg bg-white text-sm text-gray-950 shadow-md ring-1 ring-gray-950/10 transition-[scale,opacity] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 dark:bg-popover dark:text-popover-foreground dark:ring-border`}>
                        {reasons.map((reason) => (
                          <Select.Item key={reason} value={reason} className="flex h-7 cursor-default items-center justify-between rounded-md px-1.5 outline-none select-none data-highlighted:bg-gray-100 dark:data-highlighted:bg-accent">
                            <Select.ItemText>{reason}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="size-4" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field name="name" label="Full name" placeholder="Jane Smith" autoComplete="name" maxLength={255} />
                <Field name="email" label="Email" type="email" placeholder="jane@company.com" autoComplete="email" maxLength={255} />
                <Field name="company" label="Company" optional placeholder="Company name" autoComplete="organization" maxLength={255} />
                <Field name="phone" label="Phone" optional type="tel" placeholder="+1 555 012 3456" autoComplete="tel" maxLength={20} />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="contact-message" className="text-sm leading-none font-medium">
                  Message
                </label>
                <textarea id="contact-message" name="message" required maxLength={5000} placeholder="Tell us about your project or what you are looking for" className={`${control} block field-sizing-content min-h-20 py-2`} />
              </div>

              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

              <div className="mt-2 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button type="submit" disabled={sending} className="group inline-flex h-11 items-center gap-2 rounded-[10px] bg-gray-950 px-6 text-sm font-medium text-white transition-all outline-none hover:bg-gray-950/80 focus-visible:ring-3 focus-visible:ring-gray-400/50 active:translate-y-px disabled:opacity-50 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/80">
                  Send message
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </button>
                <p className={`flex items-center gap-2 text-sm ${muted}`}>
                  <Clock className="size-4 shrink-0" />
                  We reply within one business day.
                </p>
              </div>
            </form>

            <div className="flex min-w-0 flex-col gap-6">
              <div className={`${card} p-6`}>
                <h3 className="text-xl font-semibold tracking-tight">Prefer to talk directly?</h3>
                <p className={`mt-2 text-sm ${muted}`}>Call or email us. You will always speak to a real person, never a call centre.</p>
                <ul className="mt-4 divide-y divide-gray-200 dark:divide-border">
                  {channels.map(({ label, value, href, icon: Icon, animate, transition }) => (
                    <li key={label} className="py-3 last:pb-0">
                      <a href={href} className="group flex items-center gap-3 outline-none focus-visible:ring-3 focus-visible:ring-gray-400/50">
                        <motion.span className="flex text-blue-500" animate={animate} transition={transition}>
                          <Icon className="size-5" />
                        </motion.span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className={`text-xs ${muted}`}>{label}</span>
                          <span className="truncate text-sm font-medium transition-colors group-hover:text-blue-500">{value}</span>
                        </span>
                        <ArrowUpRight className={`size-4 shrink-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-500 ${muted}`} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative h-44 overflow-hidden rounded-3xl border border-gray-200 bg-gray-100 dark:border-border dark:bg-muted">
                <MapArt />
                <div className="absolute top-1/2 left-1/2 flex size-10 -translate-1/2 items-center justify-center">
                  <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-blue-500/30 motion-reduce:hidden" />
                  <span className="relative flex size-9 items-center justify-center rounded-full bg-blue-500 text-white">
                    <MapPin className="size-4" />
                  </span>
                </div>
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/90 px-3 py-2 text-xs backdrop-blur-sm dark:border-border dark:bg-card/90">
                  <span className="truncate font-medium">{address}</span>
                  <a href={directionsUrl} target={directionsUrl === "#" ? undefined : "_blank"} rel="noreferrer" className="shrink-0 font-medium text-blue-500 hover:underline">
                    Directions
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div aria-live="polite">
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed right-4 bottom-4 z-50 flex w-[380px] max-w-[calc(100vw-2rem)] gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm text-gray-950 shadow-lg dark:border-border dark:bg-popover dark:text-popover-foreground"
            >
              {toast.ok ? <CircleCheck className="size-4 shrink-0" /> : <CircleX className="size-4 shrink-0 text-destructive" />}
              <div className="flex flex-col gap-1">
                <p className="font-medium">{toast.title}</p>
                <p className={muted}>{toast.text}</p>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </MotionConfig>
  )
}
