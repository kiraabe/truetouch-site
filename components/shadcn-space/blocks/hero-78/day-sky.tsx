"use client";

import { useEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { PlaneIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const stars = [
  "top-1/12 start-1/12",
  "top-1/6 start-1/4",
  "top-1/12 start-2/5",
  "top-1/4 start-1/2",
  "top-1/12 start-3/5",
  "top-1/5 start-3/4",
  "top-1/3 start-5/6",
  "top-1/12 start-11/12",
  "top-1/3 start-1/6",
  "top-2/5 start-2/3",
  "top-1/6 start-7/8",
  "top-2/5 start-1/3",
];

const places = [0.1, 0.3, 0.5, 0.7, 0.88];
const orbs = [
  { icon: PlaneIcon, color: "text-[#A9C731]" },
  { icon: PlaneIcon, color: "text-[#A9C731]" },
  { icon: PlaneIcon, color: "text-orange-400" },
  { icon: PlaneIcon, color: "text-red-500" },
  { icon: PlaneIcon, color: "text-sky-400" },
];
const heightAt = (place: number) => 100 - 400 * place * (1 - place);
const rotationAt = (place: number, heightToWidth: number) =>
  Math.atan2(-4 * (1 - 2 * place) * heightToWidth, 1) * (180 / Math.PI) + 90;

type DaySkyProps = {
  active: number;
  isCovered: boolean;
  reduceMotion: boolean;
};

const DaySky = ({ active, isCovered, reduceMotion }: DaySkyProps) => {
  const isNight = active === places.length - 1;
  const routeRef = useRef<HTMLDivElement>(null);
  const [routeAspect, setRouteAspect] = useState(1);
  const orb = orbs[active] ?? orbs[0];
  const Icon = orb.icon;
  const [move, setMove] = useState({
    from: places[active],
    to: places[active],
    day: 0,
  });

  if (move.to !== places[active]) {
    const isNewDay = active === 0 && move.to === places[places.length - 1];
    setMove({
      from: isNewDay ? places[active] : move.to,
      to: places[active],
      day: isNewDay ? move.day + 1 : move.day,
    });
  }

  useEffect(() => {
    const route = routeRef.current;
    if (!route) return;

    const updateAspect = () => {
      const { width, height } = route.getBoundingClientRect();
      if (width) setRouteAspect(height / width);
    };
    const observer = new ResizeObserver(updateAspect);
    observer.observe(route);
    updateAspect();
    return () => observer.disconnect();
  }, []);

  const progress = useMotionValue(0);
  const place = useTransform(
    progress,
    (value) => move.from + (move.to - move.from) * value,
  );
  const left = useTransform(place, (value) => `${value * 100}%`);
  const top = useTransform(place, (value) => `${heightAt(value)}%`);
  const rotation = useTransform(place, (value) => rotationAt(value, routeAspect));

  useEffect(() => {
    progress.set(0);
    const controls = animate(progress, 1, {
      duration: reduceMotion ? 0 : 1.6,
      ease: "linear",
    });
    return controls.stop;
  }, [move.day, move.from, move.to, progress, reduceMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <motion.div
        initial={false}
        animate={{ opacity: isNight ? 1 : 0 }}
        transition={{ duration: 1.2 }}
        className="absolute inset-0"
      >
        {stars.map((star, index) => (
          <motion.span
            key={star}
            animate={reduceMotion ? undefined : { opacity: [0.2, 1, 0.2] }}
            transition={{
              duration: 2 + (index % 3),
              repeat: Infinity,
              delay: index * 0.2,
            }}
            className={cn("absolute size-0.5 rounded-full bg-white", star)}
          />
        ))}
      </motion.div>

      <motion.div
        initial={false}
        animate={{ opacity: isCovered ? 0 : 1 }}
        transition={{ duration: 0.5 }}
        ref={routeRef}
        className="absolute top-28 end-8 start-1/2 h-64 max-md:hidden lg:end-16"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="size-full overflow-visible text-white/60"
        >
          <path
            d="M 0 100 Q 50 -100 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="1 9"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <motion.span
          key={move.day}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ left, top }}
          transition={{ duration: 0.2 }}
          className="absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
        >
          <motion.span
            style={{ rotate: rotation }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span
              className={cn(
                "relative flex size-12 items-center justify-center drop-shadow-lg transition-colors duration-1000",
                orb.color,
              )}
            >
              <AnimatePresence initial={false}>
                <motion.span
                  key={active}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.4 }}
                  transition={{ duration: 0.7, ease: "easeInOut" }}
                  className="absolute"
                >
                  <Icon className="size-10 fill-current/20" strokeWidth={1.75} />
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.span>
        </motion.span>
      </motion.div>
    </div>
  );
};

export default DaySky;
