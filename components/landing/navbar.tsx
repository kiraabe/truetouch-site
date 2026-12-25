"use client"

import { useEffect, useState, type CSSProperties } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react"
import { ArrowUpRight, Menu, X } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import DropdownMenu11 from "@/components/shadcn-space/dropdown-menu/dropdown-menu-11"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import SwitchToggleThemeDemo from "@/components/shadcn-space/switch/switch-03"
import { siteConfig } from "@/lib/site-config"
import { useLocalization } from "@/lib/localization"

import { EASE, pressable } from "./motion"

// Add or remove pages here.
const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "Blog", href: "/blog/" },
  { label: "Contact", href: "/contact/" },
]

const menuItem = {
  hidden: { opacity: 0, x: -8 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25, ease: EASE },
  },
}

// Stagger step for the CSS entrance animation (60ms each)
const step = (i: number) => ({ "--i": i }) as CSSProperties

const normalize = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p)

function isActive(pathname: string, href: string) {
  const path = normalize(pathname)
  const target = normalize(href)
  return target === "/" ? path === "/" : path === target || path.startsWith(`${target}/`)
}

export function Navbar({ inline = false }: { inline?: boolean }) {
  const pathname = usePathname() ?? "/"
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { t } = useLocalization()

  const { scrollYProgress } = useScroll()

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  })

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const closeMobileMenu = () => setMobileMenuOpen(false)
  const isHome = normalize(pathname) === "/"
  if (isHome && !inline) return null
  const floating = scrolled
  const overHero = isHome && !floating

  return (
    <header
      className={[
        "inset-x-0 top-0 z-50 transition-colors duration-300",
        floating ? "fixed" : "absolute",
        floating
          ? "border-b bg-background/85 shadow-sm backdrop-blur-xl"
          : "bg-transparent",
        overHero ? "px-4 sm:px-6 lg:px-8" : "",
      ].join(" ")}
    >
      <div
        className={[
          "mx-auto flex max-w-7xl items-center justify-between py-2 transition-colors",
          overHero
            ? "mt-3 rounded-full bg-white/10 px-3 backdrop-blur-md sm:px-5 lg:px-6"
            : "px-4 sm:px-6 lg:px-8",
        ].join(" ")}
      >
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className={[
            "nav-in flex shrink-0 items-center gap-2",
            overHero && "text-white",
          ].filter(Boolean).join(" ")}
          style={step(0)}
        >
          <img
            src="/images/truetouch-logo-compact.webp"
            alt={siteConfig.name}
            className={`h-8 w-auto shrink-0 object-contain sm:h-10 ${overHero ? "brightness-0 invert" : ""}`}
          />
        </Link>

        {/* Desktop Navigation */}
        <nav
          className={[
            "nav-in hidden shrink-0 items-center gap-0.5 lg:flex",
            overHero
              ? "rounded-full px-1 py-1"
              : "rounded-full border bg-background/60 px-2 py-1.5 shadow-sm backdrop-blur-md",
          ].join(" ")}
          style={step(1)}
          aria-label={t("Main")}
        >
          {navItems.map((item) => {
            const active = isActive(pathname, item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "relative whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-medium transition-colors",
                  overHero
                    ? active
                      ? "text-neutral-950"
                      : "text-white/85 hover:bg-white/20 hover:text-white"
                    : active
                      ? "text-background"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                ].join(" ")}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    className={[
                      "absolute inset-0 rounded-full shadow-sm",
                      overHero ? "bg-white" : "bg-foreground",
                    ].join(" ")}
                  />
                )}

                <span className="relative">{t(item.label)}</span>
              </Link>
            )
          })}
        </nav>

        {/* Desktop Actions */}
        <div
          className="nav-in hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-2"
          style={step(2)}
        >
          <div className="shrink-0">
            <DropdownMenu11
              compactUntilXl
              triggerClassName={
                overHero
                  ? "border-white bg-transparent text-white hover:bg-white/10 hover:text-white [&_svg]:text-white"
                  : undefined
              }
            />
          </div>
          <div className={`shrink-0 ${overHero ? "[&_span]:text-white" : ""}`}>
            <SwitchToggleThemeDemo />
          </div>

          <motion.div {...pressable}>
            {overHero ? (
              <Link
                href="/contact/"
                className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white py-1 pe-5 ps-1 text-sm font-medium text-neutral-950 transition-colors hover:bg-[#A9C731] hover:text-white"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-[#A9C731] text-neutral-950 transition-colors group-hover:bg-white">
                  <ArrowUpRight className="size-4" />
                </span>
                {t("Contact us")}
              </Link>
            ) : (
              <Link
                href="/contact/"
                className={`${buttonVariants({ size: "sm" })} shrink-0 gap-1.5 whitespace-nowrap !text-white`}
              >
                {t("Contact us")}
                <ArrowUpRight className="size-4" />
              </Link>
            )}
          </motion.div>
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="outline"
          size="icon"
          className={`nav-in border backdrop-blur-md lg:hidden ${overHero ? "border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white" : "bg-background/70"}`}
          style={step(2)}
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-label={t(mobileMenuOpen ? "Close navigation" : "Open navigation")}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mobileMenuOpen ? "close" : "open"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="inline-flex"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute inset-x-4 top-full mt-2 origin-top overflow-hidden rounded-2xl border bg-background/95 shadow-xl backdrop-blur-xl lg:hidden"
          >
            <motion.nav
              initial="hidden"
              animate="show"
              variants={{
                show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
              }}
              className="p-3"
              aria-label={t("Mobile")}
            >
              <div className="flex flex-col">
                {navItems.map((item) => {
                  const active = isActive(pathname, item.href)

                  return (
                    <motion.div key={item.href} variants={menuItem}>
                      <Link
                        href={item.href}
                        onClick={closeMobileMenu}
                        aria-current={active ? "page" : undefined}
                        className={[
                          "block rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                          active
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        ].join(" ")}
                      >
                        {t(item.label)}
                      </Link>
                    </motion.div>
                  )
                })}
              </div>

              <motion.div variants={menuItem} className="mt-2 border-t pt-3">
                <DropdownMenu11 />
              </motion.div>

              <motion.div
                variants={menuItem}
                className="mt-2 flex items-center gap-2"
              >
                <ThemeToggle compact />
                <Link
                  href="/contact/"
                  onClick={closeMobileMenu}
                  className={`${buttonVariants({ size: "default" })} flex-1 shrink-0 gap-1.5 whitespace-nowrap`}
                >
                  {t("Contact us")}
                  <ArrowUpRight className="size-4" />
                </Link>
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll Progress */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute bottom-0 start-0 h-[2px] w-full origin-left bg-primary"
      />
    </header>
  )
}
