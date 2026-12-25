"use client"

import { useLocalization } from "@/lib/localization"

export function AboutHero() {
  const { t } = useLocalization()
  return (
    <section className="border-b px-4 pb-12 pt-32 sm:px-6 sm:pt-36 md:pb-16 md:pt-40 lg:px-8">
      <div className="hero-in mx-auto max-w-6xl text-center">
        <h1 className="text-balance text-4xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl lg:text-5xl xl:whitespace-nowrap">
          {t("Connecting employers with talent")}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
          {t("Recruitment for households and businesses, from search to deployment.")}
        </p>
      </div>
    </section>
  )
}
