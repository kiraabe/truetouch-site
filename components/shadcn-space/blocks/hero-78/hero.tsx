"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import {
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import BookingBar from "@/components/shadcn-space/blocks/hero-78/booking-bar";
import DaySky from "@/components/shadcn-space/blocks/hero-78/day-sky";
import Navbar, {
  type NavLinkItem,
} from "@/components/shadcn-space/blocks/hero-78/navbar";
import SkyBadge from "@/components/shadcn-space/blocks/hero-78/sky-badge";
import TimeBar from "@/components/shadcn-space/blocks/hero-78/time-bar";
import type { Moment } from "@/components/shadcn-space/blocks/hero-78/data";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const HIGHLIGHT_MS = 1800;
const AUTOPLAY_MS = 5000;

const headline = [
  { text: "Hire Skilled Workers", accent: false },
  { text: "with True Touch", accent: true },
];

type HeroProps = {
  navData: NavLinkItem[];
  moments: Moment[];
  showNavbar?: boolean;
};

const Hero78 = ({ navData, moments, showNavbar = true }: HeroProps) => {
  const reduceMotion = Boolean(useReducedMotion());
  if (moments[0]) preload(moments[0].image, { as: "image", fetchPriority: "high" });
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [isHighlighted, setIsHighlighted] = useState(false);

  const isPlaying = true;
  const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

  const focusSearch = () => {
    setIsHighlighted(true);
    sectionRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (!isPlaying || reduceMotion) return;
    const id = window.setTimeout(
      () => setActive((active + 1) % moments.length),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(id);
  }, [active, isPlaying, reduceMotion, moments.length]);

  useEffect(() => {
    if (!isHighlighted) return;
    const id = window.setTimeout(() => setIsHighlighted(false), HIGHLIGHT_MS);
    return () => window.clearTimeout(id);
  }, [isHighlighted]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        aria-label="International recruitment journey originating in Ethiopia and reaching Qatar, Oman, Saudi Arabia, Kuwait, Jordan, UAE, Bahrain, and Lebanon"
        className="relative bg-neutral-950"
      >
        <div className="sticky top-0 isolate flex min-h-svh flex-col text-white">
          <div className="absolute inset-0 -z-10 overflow-hidden">
            {moments.map((item, index) => (
              <motion.img
                key={item.id}
                src={item.image}
                alt={index === active ? item.alt : ""}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                initial={false}
                animate={{
                  opacity: index === active ? 1 : 0,
                  scale: index === active || reduceMotion ? 1 : 1.06,
                }}
                transition={{ duration: 1.6, ease: "easeInOut" }}
                className="absolute inset-0 size-full object-cover"
              />
            ))}

            <DaySky
              active={active}
              isCovered={false}
              reduceMotion={reduceMotion}
            />

            <div className="absolute inset-0 bg-linear-to-r from-black/65 via-black/20 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-black/35" />
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col">
            {showNavbar && <Navbar navData={navData} onBook={focusSearch} />}

            <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col justify-end gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:gap-8 md:px-8 lg:px-16 2xl:max-w-[1600px]">
              <div className="flex min-w-0 flex-col items-start gap-3 md:gap-5">
                <SkyBadge place="Your Partner in Global Recruitment" />

                <h1 className="text-4xl leading-none font-semibold sm:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl">
                  {headline.map((line, index) => (
                    <span
                      key={line.text}
                      className="block overflow-hidden pb-2"
                    >
                      <motion.span
                        initial={{ y: "110%" }}
                        animate={{ y: "0%" }}
                        transition={{
                          duration: 1.1,
                          ease: EASE,
                          delay: 0.3 + index * 0.16,
                        }}
                        className={cn(
                          "block",
                          line.accent && "text-[#A9C731]",
                        )}
                      >
                        {line.text}{" "}
                      </motion.span>
                    </span>
                  ))}
                </h1>

                <p className="max-w-2xl text-sm text-white/90 md:text-base xl:text-lg 2xl:max-w-3xl">
                  True Touch connects employers with vetted, skilled professionals from Asia and Africa. We provide reliable domestic helpers, healthcare workers, chefs, and skilled labor across the Gulf, Middle East, and beyond.
                </p>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 48 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.8 }}
              className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 pb-4 md:px-8 md:pb-5 lg:px-16 2xl:max-w-[1600px]"
            >
              <TimeBar
                moments={moments}
                active={active}
                isPlaying={isPlaying}
                reduceMotion={reduceMotion}
                duration={AUTOPLAY_MS / 1000}
                onSelect={setActive}
              />
              <BookingBar isHighlighted={isHighlighted} />
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
};

export default Hero78;
