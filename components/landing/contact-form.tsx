"use client"

import * as React from "react"
import { CheckCircle2, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ApiError, submitContact } from "@/lib/api"

type Status = "idle" | "sending" | "sent" | "error"

/**
 * Posts to POST /api/contact-us. Messages show up in the admin's "Contact Messages"
 * page (and notify admins). Drop it anywhere: <ContactForm />.
 */
export function ContactForm({ className = "" }: { className?: string }) {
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
        name: field("name"),
        email: field("email"),
        phone: field("phone"),
        subject: field("subject"),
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
            : api?.message || "Something went wrong. Please try again."
      )
      setDetails(api?.details ?? [])
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className={`flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center ${className}`}>
        <CheckCircle2 className="size-10 text-primary" />
        <p className="text-lg font-semibold">Thank you! Your message has been received.</p>
        <p className="text-sm text-muted-foreground">We will contact you soon.</p>
        <Button variant="outline" onClick={() => setStatus("idle")}>Send another message</Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className={`grid gap-4 ${className}`} noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="cf-name">Name</Label>
          <Input id="cf-name" name="name" autoComplete="name" required maxLength={255} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="cf-email">Email</Label>
          <Input id="cf-email" name="email" type="email" autoComplete="email" required maxLength={255} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="cf-phone">Phone (optional)</Label>
          <Input id="cf-phone" name="phone" type="tel" autoComplete="tel" maxLength={20} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="cf-subject">Subject</Label>
          <Input id="cf-subject" name="subject" required maxLength={255} />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cf-message">Message</Label>
        <Textarea id="cf-message" name="message" required maxLength={5000} rows={5} />
      </div>

      {/* Honeypot: hidden from people and screen readers, bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status === "error" && (
        <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          <p>{error}</p>
          {details.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {details.map((d) => <li key={d}>{d}</li>)}
            </ul>
          )}
        </div>
      )}

      <div>
        <Button type="submit" disabled={status === "sending"}>
          <Send /> {status === "sending" ? "Sending..." : "Send message"}
        </Button>
      </div>
    </form>
  )
}
