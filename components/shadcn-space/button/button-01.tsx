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
        buttonVariants(),
        "group fixed right-5 bottom-5 z-50 h-12 w-fit overflow-hidden rounded-full border-0 bg-[#25D366] p-1 ps-6 pe-14 text-sm font-medium text-white shadow-xl transition-all duration-500 hover:bg-[#1fbd5a] hover:ps-14 hover:pe-6 focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:right-8 sm:bottom-8",
      )}
    >
      <span className="relative z-10 transition-all duration-500">
        Let&apos;s Collaborate
      </span>
      <span className="absolute right-1 flex size-10 items-center justify-center rounded-full bg-background text-foreground transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45">
        <Image
          src="/images/whatsapp-icon.webp"
          alt=""
          width={32}
          height={32}
          className="size-8"
        />
      </span>
    </a>
  )
}

export default WhatsAppWidget
