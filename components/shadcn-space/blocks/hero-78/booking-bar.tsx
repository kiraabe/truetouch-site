"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BriefcaseBusiness, Check, ChevronDown, Globe2, Search, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useApi } from "@/hooks/use-api";
import { getCandidateFilterOptions } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useLocalization } from "@/lib/localization";

const DESTINATIONS = ["Qatar", "Oman", "Saudi Arabia", "Kuwait", "Jordan", "UAE", "Bahrain", "Lebanon"];
const CATEGORY_FALLBACK = ["Cleaners", "Electricians", "Housekeepers", "Kitchen helpers", "Laundry services", "Nannies and caregivers", "Waiters/waitresses", "Warehouse staff"];

const segmentTriggerClass =
  "flex h-14 w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-full border-0 bg-transparent px-5 text-start font-normal shadow-none transition-colors hover:bg-muted/70 dark:bg-transparent dark:hover:bg-muted/70";

type BookingBarProps = { isHighlighted: boolean };

type SearchFieldProps = {
  icon: LucideIcon;
  label: string;
  placeholder: string;
  value: string;
  options: string[];
  translateOptions?: boolean;
  labels?: Record<string, string>;
  onChange: (value: string) => void;
};

const SearchField = ({ icon: Icon, label, placeholder, value, options, translateOptions = false, labels, onChange }: SearchFieldProps) => {
  const [open, setOpen] = useState(false);
  const { t } = useLocalization();
  const optionLabel = (option: string) => labels?.[option] ?? (translateOptions ? t(option) : option);

  return (
    <div className="min-w-0 md:flex-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="ghost" className={segmentTriggerClass} />}>
          <span className="flex min-w-0 items-center gap-3">
            <Icon className="size-6 shrink-0 text-foreground/80" aria-hidden="true" />
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-semibold leading-tight text-foreground">{t(label)}</span>
              <span className="truncate text-sm leading-tight text-muted-foreground">{value ? optionLabel(value) : t(placeholder)}</span>
            </span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent className="w-64 p-1.5" align="start" sideOffset={12}>
          <div className="flex max-h-64 flex-col gap-0.5 overflow-y-auto">
            <button
              type="button"
              onClick={() => { onChange(""); setOpen(false); }}
              className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-sm transition-colors hover:bg-muted", !value && "bg-muted font-medium")}
            >
              <span>{t(placeholder)}</span>
              {!value && <Check className="size-3.5 text-foreground" />}
            </button>
            {options.map((option) => {
              const selected = value === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => { onChange(option); setOpen(false); }}
                  className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-sm transition-colors hover:bg-muted", selected && "bg-muted font-medium")}
                >
                  <span>{optionLabel(option)}</span>
                  {selected && <Check className="size-3.5 text-foreground" />}
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

const BookingBar = ({ isHighlighted }: BookingBarProps) => {
  const { locale, t } = useLocalization();
  const [profession, setProfession] = useState("");
  const [country, setCountry] = useState("");
  const [skill, setSkill] = useState("");
  const { data: filterOptions } = useApi(() => getCandidateFilterOptions(locale), [locale]);
  const labels = locale === "AR" ? filterOptions?.labels : undefined;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Hydrate selections from the search URL after the static page loads.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfession(params.get("profession") ?? "");
    setCountry(params.get("country") ?? "");
    setSkill(params.get("skill") ?? "");
  }, []);

  const searchCandidates = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (profession) params.set("profession", profession);
    if (country) params.set("country", country);
    if (skill) params.set("skill", skill);
    const query = params.toString();
    window.location.assign(new URL(`/${query ? `?${query}` : ""}#candidates`, window.location.origin).toString());
  };

  const form = (
    <form
      aria-label={t("Search candidates")}
      onSubmit={searchCandidates}
      className="flex w-full flex-col gap-2 md:flex-row md:items-center md:gap-0"
    >
      <SearchField
        icon={BriefcaseBusiness}
        label="Job Category"
        placeholder="Any category"
        value={profession}
        options={filterOptions?.professions.length ? filterOptions.professions : CATEGORY_FALLBACK}
        translateOptions={!filterOptions?.professions.length}
        labels={labels}
        onChange={setProfession}
      />
      <div className="hidden h-8 w-px shrink-0 bg-border md:block" aria-hidden="true" />
      <SearchField
        icon={Globe2}
        label="Destination Country"
        placeholder="Any destination"
        value={country}
        options={DESTINATIONS}
        translateOptions
        labels={labels}
        onChange={setCountry}
      />
      <div className="hidden h-8 w-px shrink-0 bg-border md:block" aria-hidden="true" />
      <SearchField
        icon={Sparkles}
        label="Skills"
        placeholder="Any skill"
        value={skill}
        options={filterOptions?.skillLevels ?? []}
        labels={labels}
        onChange={setSkill}
      />
      <Button
        type="submit"
        className="h-14 shrink-0 cursor-pointer gap-2 rounded-full bg-[#A9C731] px-5 text-base font-medium text-neutral-950 hover:bg-[#A9C731]/80 lg:h-16 lg:gap-2.5 lg:px-9 lg:text-lg"
      >
        <Search className="size-5" aria-hidden="true" />
        {t("Search Candidates")}
      </Button>
    </form>
  );

  return (
    <div className="w-full">
      <div className="hidden flex-col md:flex">
        <div
          className={cn(
            "flex items-center rounded-full bg-background p-2 text-foreground shadow-2xl ring-0 ring-[#A9C731] transition-shadow duration-500",
            isHighlighted && "ring-4",
          )}
        >
          {form}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl bg-background p-3 text-foreground shadow-2xl md:hidden">
        {form}
      </div>
    </div>
  );
};

export default BookingBar;
