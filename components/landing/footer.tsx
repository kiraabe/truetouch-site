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
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react"

import { openCookiePreferences } from "@/lib/cookie-consent"
import { useLocalization } from "@/lib/localization"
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
      { label: "FAQs", href: "/#faqs" },
      { label: "OUR PARTNERS", href: "/#government-platforms" },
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
  const { t } = useLocalization()

  return (
    <footer className="relative overflow-hidden border-t bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Main */}
        <div className="grid gap-12 py-14 lg:grid-cols-12 lg:py-16">
          {/* Brand */}
          <Reveal
            variant="slideLeft"
            className="flex flex-col items-start text-start lg:col-span-5"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
            >
              <img
                src="/images/truetouch-logo.webp"
                alt={siteConfig.name}
                className="h-24 w-auto -translate-x-[14.5%] rtl:translate-x-[14.5%]"
              />
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              {t(siteConfig.description)}
            </p>

            {siteConfig.socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-1.5">
                {siteConfig.socials.map(({ icon, label, href }) => {
                  const Icon = socialIcons[icon]
                  return (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t(label)}
                      className="flex size-9 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-all hover:border-foreground/30 hover:text-foreground active:scale-95"
                    >
                      <Icon className="size-4" />
                    </a>
                  )
                })}
              </div>
            )}
          </Reveal>

          {/* Navigation */}
          <Stagger
            delay={0.05}
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:ps-8"
          >
            {footerNavigation.map((group) => (
              <Item key={group.title}>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                    {t(group.title)}
                  </h4>

                  <ul className="mt-5 space-y-3">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {t(link.label)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Item>
            ))}

            <Item>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  {t("Contact Details")}
                </h4>

                <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                  {siteConfig.contact.address && (
                    <li className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 size-4 shrink-0" />
                      <span>{t(siteConfig.contact.address)}</span>
                    </li>
                  )}
                  {siteConfig.contact.email && (
                    <li className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 size-4 shrink-0" />
                      <a
                        href={`mailto:${siteConfig.contact.email}`}
                        className="break-all transition-colors hover:text-foreground"
                      >
                        {siteConfig.contact.email}
                      </a>
                    </li>
                  )}
                  {siteConfig.contact.phones.map((phone) => (
                    <li key={phone} className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 size-4 shrink-0" />
                      <a
                        href={`tel:${phone.replace(/\s+/g, "")}`}
                        className="transition-colors hover:text-foreground"
                      >
                        <bdi dir="ltr">{phone}</bdi>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Item>
          </Stagger>
        </div>

        {/* Bottom Bar */}
        <Reveal>
          <div className="flex flex-col gap-4 border-t py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground" suppressHydrationWarning>
              {t("© ${year} " + siteConfig.name + ". All rights reserved.", { year: new Date().getFullYear() })}
            </p>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={openCookiePreferences}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-95"
              >
                {t("Cookie preferences")}
              </button>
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
                {t("Back to top")}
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
