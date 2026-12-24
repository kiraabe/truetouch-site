import Image from "next/image"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { siteConfig } from "@/lib/site-config"

const WhatsAppWidget = () => {
  const phoneNumber = siteConfig.contact.phone.replace(/\D/g, "")

  return (
    <a
      href={`https://wa.me/${phoneNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with TrueTouch on WhatsApp"
      title="Chat with TrueTouch on WhatsApp"
      className={cn(
        buttonVariants({ size: "icon" }),
        "fixed right-5 bottom-5 z-50 size-14 rounded-full bg-[#25D366] p-1 shadow-xl transition-transform hover:scale-105 hover:bg-[#1fbd5a] focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:right-8 sm:bottom-8",
      )}
    >
      <Image
        src="/images/whatsapp-icon.webp"
        alt=""
        width={48}
        height={48}
        className="size-12"
      />
    </a>
  )
}

export default WhatsAppWidget
