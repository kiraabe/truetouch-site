"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import type { CandidateSummary } from "@/lib/api";
import { useLocalization } from "@/lib/localization";
import { cn } from "@/lib/utils";

export type CandidateFilters = {
  professions: string[];
  countries: string[];
  skillLevels: string[];
  age: [number, number] | null;
};

export const EMPTY_CANDIDATE_FILTERS: CandidateFilters = {
  professions: [],
  countries: [],
  skillLevels: [],
  age: null,
};

export const matchesCandidateFilters = (
  candidate: CandidateSummary,
  filters: CandidateFilters,
) =>
  (filters.professions.length === 0 ||
    filters.professions.includes(candidate.profession ?? "")) &&
  (filters.countries.length === 0 ||
    filters.countries.includes(candidate.preferred_work_country ?? "")) &&
  (filters.skillLevels.length === 0 ||
    filters.skillLevels.includes(candidate.skill_level)) &&
  (filters.age === null ||
    (candidate.age !== null &&
      candidate.age >= filters.age[0] &&
      candidate.age <= filters.age[1]));

type FacetKey = "professions" | "countries" | "skillLevels";

type Facet = {
  key: FacetKey;
  title: string;
  options: [string, number][];
  selected: string[];
};

const SPRING = { type: "spring", bounce: 0.2, duration: 0.5 } as const;

const collectFacet = (values: (string | null)[]) => {
  const counts = new Map<string, number>();
  for (const value of values) {
    const name = value?.trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
};

const FilterSection = ({
  index,
  header,
  children,
}: {
  index: number;
  header: ReactNode;
  children: ReactNode;
}) => (
  <>
    {index > 0 && <Separator />}
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING, delay: 0.05 + index * 0.05 }}
      className="flex flex-col gap-4"
    >
      {header}
      {children}
    </motion.div>
  </>
);

type Props = {
  candidates: CandidateSummary[];
  value: CandidateFilters;
  onChange: (filters: CandidateFilters) => void;
  matchCount: number;
  className?: string;
};

const DropdownMenu09 = ({
  candidates,
  value,
  onChange,
  matchCount,
  className,
}: Props) => {
  const { t } = useLocalization();
  const id = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const professions = collectFacet(candidates.map((c) => c.profession));
  const countries = collectFacet(candidates.map((c) => c.preferred_work_country));
  const skillLevels = collectFacet(candidates.map((c) => c.skill_level));

  const ages = candidates.flatMap((c) => (c.age === null ? [] : [c.age]));
  const ageBounds: [number, number] | null = ages.length
    ? [Math.min(...ages), Math.max(...ages)]
    : null;

  const facetList: Facet[] = [
    { key: "professions", title: "Profession", options: professions, selected: value.professions },
    { key: "countries", title: "Destination country", options: countries, selected: value.countries },
    { key: "skillLevels", title: "Skill level", options: skillLevels, selected: value.skillLevels },
  ];
  const facets = facetList.filter((facet) => facet.options.length > 0);

  const activeCount =
    value.professions.length +
    value.countries.length +
    value.skillLevels.length +
    (value.age ? 1 : 0);

  const toggle = (key: FacetKey, name: string) => {
    const current = value[key];
    onChange({
      ...value,
      [key]: current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    });
  };

  return (
    <div className={cn("relative flex w-full items-start justify-center px-4", className)}>
      <div className="flex w-full justify-center">
        <div
          style={{ borderRadius: open ? 24 : 9999 }}
          className={cn(
            "relative w-full overflow-hidden border border-border",
            open
              ? "absolute start-0 top-0 z-50 w-[min(28rem,calc(100vw-2rem))] bg-background shadow-lg"
              : "w-full",
          )}
        >
          {!open ? (
              <div key="trigger">
                <Button
                  variant="ghost"
                  aria-expanded={open}
                  onClick={() => setOpen(true)}
                  className="h-auto w-full justify-between gap-3 rounded-full px-4 py-2.5 hover:bg-transparent dark:hover:bg-transparent cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="size-4" />
                    <span className="text-sm font-semibold">{t("Filters")}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    {activeCount > 0 && <Badge>{activeCount}</Badge>}
                    <ChevronDown className="size-4 text-muted-foreground" />
                  </span>
                </Button>
              </div>
            ) : (
              <div key="content">
                <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2">
                    <p className="text-base font-semibold text-foreground">{t("Filters")}</p>
                    {activeCount > 0 && <Badge>{activeCount}</Badge>}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer"
                    onClick={() => setOpen(false)}
                  >
                    <ChevronUp className="size-4" />
                    <span className="sr-only">{t("Close filters")}</span>
                  </Button>
                </div>

                <Separator />

                <ScrollArea className="**:data-[slot=scroll-area-viewport]:max-h-80">
                  <div className="flex flex-col gap-5 p-4 sm:p-5">
                    {facets.map((facet, index) => (
                      <FilterSection
                        key={facet.key}
                        index={index}
                        header={<Label>{t(facet.title)}</Label>}
                      >
                        <div className="grid grid-cols-2 gap-2">
                          {facet.options.map(([name, count], optionIndex) => {
                            const checked = facet.selected.includes(name);
                            const optionId = `${id}-${facet.key}-${optionIndex}`;
                            return (
                              <div
                                key={name}
                                className={cn(
                                  "flex items-center gap-2 rounded-lg border border-border px-3 transition-colors",
                                  checked && "bg-accent",
                                )}
                              >
                                <Checkbox
                                  id={optionId}
                                  checked={checked}
                                  onCheckedChange={() => toggle(facet.key, name)}
                                  className="cursor-pointer"
                                />
                                <Label
                                  htmlFor={optionId}
                                  className="flex-1 cursor-pointer justify-between py-2.5"
                                >
                                  {name}
                                  <span className="text-xs font-normal text-muted-foreground">
                                    {count}
                                  </span>
                                </Label>
                              </div>
                            );
                          })}
                        </div>
                      </FilterSection>
                    ))}

                    {ageBounds && ageBounds[0] < ageBounds[1] && (
                      <FilterSection
                        index={facets.length}
                        header={
                          <div className="flex items-center justify-between">
                            <Label>{t("Age range")}</Label>
                            <span className="text-sm tabular-nums text-muted-foreground">
                              {(value.age ?? ageBounds)[0]} - {(value.age ?? ageBounds)[1]}
                            </span>
                          </div>
                        }
                      >
                        <Slider
                          min={ageBounds[0]}
                          max={ageBounds[1]}
                          step={1}
                          value={value.age ?? ageBounds}
                          className="**:data-[slot=slider-thumb]:cursor-pointer"
                          onValueChange={(next) => {
                            if (typeof next === "number") return;
                            onChange({ ...value, age: [next[0], next[1]] });
                          }}
                        />
                      </FilterSection>
                    )}
                  </div>
                </ScrollArea>

                <Separator />

                <div className="flex items-center gap-2 p-3 sm:px-5">
                  <Button
                    variant="outline"
                    className="rounded-full cursor-pointer"
                    disabled={activeCount === 0}
                    onClick={() =>
                      onChange({
                        professions: [],
                        countries: [],
                        skillLevels: [],
                        age: null,
                      })
                    }
                  >
                    {t("Reset")}
                  </Button>
                  <Button
                    className="flex-1 rounded-full cursor-pointer"
                    disabled={matchCount === 0}
                    onClick={() => setOpen(false)}
                  >
                    {matchCount === 0 ? (
                      t("No results")
                    ) : (
                      <span className="flex items-center gap-1">
                        {matchCount === 1
                          ? t("Show ${matchCount} result", { matchCount })
                          : t("Show ${matchCount} results", { matchCount })}
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default DropdownMenu09;
