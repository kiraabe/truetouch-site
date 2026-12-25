"use client"

import * as React from "react"
import { CheckCircle2, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ApiError, submitContact } from "@/lib/api"
import { useLocalization } from "@/lib/localization"

type Status = "idle" | "sending" | "sent" | "error"

const CONTACT_SUBJECT = "Website enquiry"

/**
 * Posts to POST /api/contact-us. Messages show up in the admin's "Contact Messages"
 * page (and notify admins). Drop it anywhere: <ContactForm />.
 */
export function ContactForm({ className = "" }: { className?: string }) {
  const { t } = useLocalization()
  const [status, setStatus] = React.useState<Status>("idle")
  const [error, setError] = React.useState<string>("")
  const [details, setDetails] = React.useState<string[]>([])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === "sending") return

    const form = e.currentTarget
    const data = new FormData(form)
    const field = (k: string) => String(data.get(k) ?? "")

    setStatus("sending")
    setError("")
    setDetails([])
    try {
      await submitContact({
        name: field("fullName").trim(),
        email: field("email"),
        phone: field("phone"),
        subject: CONTACT_SUBJECT,
        message: field("message"),
        website: field("website"),
      })
      form.reset()
      setStatus("sent")
    } catch (err) {
      const api = err instanceof ApiError ? err : null
      setError(
        api?.status === 429
          ? "Too many messages from this connection. Please try again later."
          : api?.status === 400
            ? "Please check the form and try again."
            : api?.message || t("Something went wrong. Please try again.")
      )
      setDetails(api?.details ?? [])
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className={`flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center ${className}`}>
        <CheckCircle2 className="size-10 text-primary" />
        <p className="text-lg font-semibold">{t("Thank you! Your message has been received.")}</p>
        <p className="text-sm text-muted-foreground">{t("We will contact you soon.")}</p>
        <Button variant="outline" onClick={() => setStatus("idle")}>{t("Send another message")}</Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className={`grid gap-5 ${className}`} noValidate={false}>
      <div className="grid gap-2">
        <Label htmlFor="cf-full-name">{t("Full name")}</Label>
        <Input id="cf-full-name" name="fullName" autoComplete="name" placeholder={t("Full name")} required maxLength={255} className="h-10 px-3 shadow-xs" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cf-email">{t("Email")}</Label>
        <Input id="cf-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={255} className="h-10 px-3 shadow-xs" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cf-phone">{t("Phone (optional)")}</Label>
        <Input id="cf-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" maxLength={20} className="h-10 px-3 shadow-xs" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cf-message">{t("Message")}</Label>
        <Textarea id="cf-message" name="message" placeholder="Tell us a little about your recruitment needs" required maxLength={5000} rows={4} className="min-h-24 resize-none shadow-xs" />
      </div>

      <div aria-hidden="true" className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status === "error" && (
        <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          <p>{error}</p>
          {details.length > 0 && (
            <ul className="mt-1 list-disc ps-5">
              {details.map((d) => <li key={d}>{d}</li>)}
            </ul>
          )}
        </div>
      )}

      <Button type="submit" disabled={status === "sending"} className="h-10 w-full bg-[#111827] px-4 text-white hover:bg-[#111827]/90">
        <Send /> {status === "sending" ? t("Sending...") : t("Submit inquiry")}
      </Button>
    </form>
  )
}
