"use client"

import Link from "next/link"
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedin,
  FaTelegram,
  FaTiktok,
  FaTwitter,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa"
import { ArrowUp, Mail } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/lib/site-config"

import { Item, Reveal, Stagger } from "./motion"

const footerNavigation = [
  {
    title: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about/" },
      { label: "Blog", href: "/blog/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "About Us", href: "/#about" },
      { label: "Features", href: "/#features" },
      { label: "Testimonials", href: "/#testimonials" },
      { label: "Pricing", href: "/#pricing" },
      { label: "FAQs", href: "/#faqs" },
      { label: "Government Platforms", href: "/#government-platforms" },
    ],
  },
]

const socialIcons = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  youtube: FaYoutube,
  telegram: FaTelegram,
  whatsapp: FaWhatsapp,
  tiktok: FaTiktok,
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Newsletter */}
        <Reveal variant="scaleIn">
          <div className="relative -mt-px overflow-hidden rounded-b-3xl bg-foreground px-8 py-10 text-background sm:px-12 sm:py-12">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-background/5 blur-3xl"
            />

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
              <Reveal
                variant="slideLeft"
                className="lg:col-span-7"
              >
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Have a question or a project in mind?
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-background/70">
                  Send us a message and we will get back to you.
                </p>
              </Reveal>

              <Reveal
                variant="slideRight"
                className="lg:col-span-5"
              >
                <Link
                  href="/contact/"
                  className={`${buttonVariants({ variant: "secondary", size: "lg" })} h-11 gap-2 px-6`}
                >
                  <Mail className="size-4" />
                  Contact us
                </Link>
              </Reveal>
            </div>
          </div>
        </Reveal>

        {/* Main */}
        <div className="grid gap-12 py-14 lg:grid-cols-12 lg:py-16">
          {/* Brand */}
          <Reveal
            variant="slideLeft"
            className="lg:col-span-5"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                {siteConfig.name.charAt(0)}
              </span>

              <span className="text-lg font-bold tracking-tight">
                {siteConfig.name}
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              {siteConfig.description}
            </p>

            {/* Social Links (configured in lib/site-config.ts) */}
            <Stagger
              delay={0.05}
              className="mt-6 flex flex-wrap gap-1.5"
            >
              {siteConfig.socials.map(({ icon, label, href }) => {
                const Icon = socialIcons[icon]
                return (
                <Item key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-all hover:border-foreground/30 hover:text-foreground active:scale-95"
                  >
                    <Icon className="size-4" />
                  </a>
                </Item>
                )
              })}
            </Stagger>
          </Reveal>

          {/* Navigation */}
          <Stagger
            delay={0.05}
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-8"
          >
            {footerNavigation.map((group) => (
              <Item key={group.title}>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                    {group.title}
                  </h4>

                  <ul className="mt-5 space-y-3">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Item>
            ))}
          </Stagger>
        </div>

        {/* Bottom Bar */}
        <Reveal>
          <div className="flex flex-col gap-4 border-t py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {siteConfig.name}. All rights reserved.
            </p>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  })
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-95"
              >
                Back to top
                <ArrowUp className="size-3.5" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Wordmark */}
      <Reveal
        variant="fadeIn"
        className="pointer-events-none -mb-[0.18em] select-none text-center text-[22vw] font-bold leading-none tracking-tighter text-transparent lg:text-[240px]"
      >
        <span className="bg-gradient-to-b from-foreground/15 to-transparent bg-clip-text">
          {siteConfig.name}
        </span>
      </Reveal>
    </footer>
  )
}
