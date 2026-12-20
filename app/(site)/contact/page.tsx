import type { Metadata } from "next"
import { Clock, Mail, MapPin, Phone } from "lucide-react"

import { ContactForm } from "@/components/landing/contact-form"
import { Section } from "@/components/landing/section"
import { SectionHeading } from "@/components/landing/section-heading"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = { title: "Contact" }

export default function ContactPage() {
  const { email, phone, address, hours } = siteConfig.contact
  const details = [
    { icon: Mail, label: "Email", value: email, href: email ? `mailto:${email}` : "" },
    { icon: Phone, label: "Phone", value: phone, href: phone ? `tel:${phone.replace(/\s+/g, "")}` : "" },
    { icon: MapPin, label: "Address", value: address, href: "" },
    { icon: Clock, label: "Hours", value: hours, href: "" },
  ].filter((d) => d.value)

  return (
    <Section className="pt-32 sm:pt-40">
      <SectionHeading
        eyebrow="CONTACT"
        title="Get in touch"
        description="Send us a message and we will get back to you."
      />

      <div className="mx-auto mt-14 grid max-w-5xl gap-10 lg:grid-cols-5">
        <div className={details.length ? "lg:col-span-3" : "lg:col-span-5 lg:mx-auto lg:w-full lg:max-w-2xl"}>
          <div className="rounded-2xl border bg-card p-6 shadow-xs sm:p-8">
            <ContactForm />
          </div>
        </div>

        {details.length > 0 && (
          <ul className="space-y-6 lg:col-span-2">
            {details.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-card">
                  <Icon className="size-4" />
                </span>
                <div className="text-sm leading-6">
                  <div className="font-medium">{label}</div>
                  {href ? (
                    <a href={href} className="text-muted-foreground hover:text-foreground">{value}</a>
                  ) : (
                    <div className="whitespace-pre-line text-muted-foreground">{value}</div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  )
}
