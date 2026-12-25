"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { motion } from "motion/react"
import { useLocalization } from "@/lib/localization"

import { faqContent } from "@/lib/home-content"

import { Section } from "./section"
import { SectionHeading } from "./section-heading"
import { Reveal } from "./motion"

export function Faqs() {
  const { t } = useLocalization()

  return (
    <Section id="faqs" className="border-t py-20 sm:py-24">
      <Reveal>
        <SectionHeading
          eyebrow="FAQS"
          title="Frequently Asked Questions"
          description="Answers about our services and how recruitment works."
        />
      </Reveal>

      <Reveal variant="scaleIn" className="mx-auto mt-16 max-w-4xl">
        <Accordion className="w-full divide-y rounded-3xl border bg-card px-6 sm:px-10">
          {faqContent.map((faq, index) => (
            <motion.div
              key={faq.question}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <AccordionItem
                value={`item-${index}`}
                className="border-b-0"
              >
                <AccordionTrigger className="gap-4 py-6 text-start hover:no-underline">
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-muted-foreground/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="text-base font-medium tracking-tight text-foreground">
                      {t(faq.question)}
                    </span>
                  </span>
                </AccordionTrigger>

                <AccordionContent className="pb-6 ps-9 pe-8 text-sm leading-7 text-muted-foreground">
                  {t(faq.answer)}
                </AccordionContent>
              </AccordionItem>
            </motion.div>
          ))}
        </Accordion>
      </Reveal>
    </Section>
  )
}
