import type { ReactNode } from "react"

import { Footer } from "@/components/landing/footer"
import { Navbar } from "@/components/landing/navbar"
import WhatsAppWidget from "@/components/shadcn-space/button/button-01"

// Shared shell for every public page: navbar on top, footer at the bottom.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>{children}</main>
      <Footer />
      <WhatsAppWidget />
    </div>
  )
}
