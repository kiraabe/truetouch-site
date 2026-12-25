"use client"

import { BriefcaseBusiness, Mail, MapPin, Phone } from "lucide-react"

import { ContactForm } from "@/components/landing/contact-form"
import { useLocalization } from "@/lib/localization"
import { siteConfig } from "@/lib/site-config"

export function ContactPageContent() {
  const { t } = useLocalization()
  const { email, phones, address } = siteConfig.contact
  const details = [
    { icon: Mail, label: "Email", value: email, href: email ? `mailto:${email}` : "" },
    ...phones.map((phone) => ({ icon: Phone, label: "Phone", value: phone, href: `tel:${phone.replace(/\s+/g, "")}` })),
    { icon: MapPin, label: "Address", value: address, href: "" },
    {
      icon: BriefcaseBusiness,
      label: "Recruitment services",
      value: "Domestic and professional staffing in Saudi Arabia",
      href: "",
    },
  ].filter((detail) => detail.value)
  const mapQuery = encodeURIComponent(address || "Addis Ababa, Ethiopia")
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`

  return (
    <>
      <section className="border-b px-4 pb-12 pt-32 sm:px-6 sm:pt-36 md:pb-16 md:pt-40 lg:px-8">
        <div className="hero-in mx-auto max-w-4xl text-center">
          <h1 className="text-balance text-4xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl lg:text-[56px]">
            {t("Let’s talk about your hiring needs")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
            Get in touch with TrueTouch Foreign Employment and find the right recruitment support for your home or business.
          </p>
        </div>
      </section>

      <section className="border-b px-4 py-12 sm:px-6 md:py-20 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="hero-in lg:col-span-6">
            <h2 className="text-3xl font-medium leading-tight tracking-[-0.035em] sm:text-4xl">
              {t("Get in touch with us")}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Tell us what you’re looking for. Our team is here to help with domestic and professional worker recruitment.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {details.map(({ icon: Icon, label, value, href }, index) => (
                <article key={`${label}-${index}`} className="hero-in flex min-h-40 flex-col items-start rounded-lg border bg-card p-5 transition-colors hover:bg-muted/30 sm:p-6" style={{ animationDelay: `${index * 80}ms` }}>
                  <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="mt-5 text-sm font-medium">{t(label)}</span>
                  {href ? (
                    <a href={href} className="mt-1 text-sm leading-6 text-muted-foreground transition-colors hover:text-foreground hover:underline">
                      {value}
                    </a>
                  ) : (
                    <span className="mt-1 text-sm leading-6 text-muted-foreground">{value}</span>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div className="hero-in rounded-xl border bg-card p-6 shadow-xs sm:p-8 lg:col-span-5 lg:col-start-8" style={{ animationDelay: "100ms" }}>
            <h2 className="text-2xl font-semibold tracking-tight">{t("Start a conversation")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Share a few details and we’ll be in touch.
            </p>
            <ContactForm className="mt-6" />
          </div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 md:py-20 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-xl border bg-muted shadow-xs">
          <iframe
            title="TrueTouch Foreign Employment location in Addis Ababa"
            src={`https://maps.google.com/maps?q=${mapQuery}&z=13&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[360px] w-full border-0 grayscale md:h-[500px]"
          />
          <div className="absolute bottom-6 start-6 hidden max-w-sm rounded-lg border bg-background p-6 shadow-lg md:block">
            <h2 className="text-lg font-semibold">TrueTouch Foreign Employment</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{address}</p>
            {phones.map((phone) => (
              <p key={phone} className="mt-1 text-sm text-muted-foreground"><bdi dir="ltr">{phone}</bdi></p>
            ))}
            <p className="mt-1 text-sm text-muted-foreground">{email}</p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
            >
              {t("Get directions")}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
