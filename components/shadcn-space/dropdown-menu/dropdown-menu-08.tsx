"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ChevronUp,
  Clock,
  CornerDownLeft,
  Search,
  SearchX,
  TrendingUp,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { CandidateSummary } from "@/lib/api";
import { useLocalization } from "@/lib/localization";
import { cn } from "@/lib/utils";

export type SearchScope = "all" | "name" | "profession" | "skill";

export type CandidateSearchState = {
  query: string;
  scope: SearchScope;
};

type Row = {
  id: string;
  label: string;
  kind: "result" | "recent" | "trending";
  candidate?: CandidateSummary;
  scope?: SearchScope;
};

const SCOPES: { value: SearchScope; label: string }[] = [
  { value: "all", label: "All" },
  { value: "name", label: "Name" },
  { value: "profession", label: "Profession" },
  { value: "skill", label: "Skills" },
];

const SPRING = { type: "spring", bounce: 0.2, duration: 0.5 } as const;
const MAX_RECENT = 4;
const TRENDING_COUNT = 4;

export const matchesCandidateSearch = (
  candidate: CandidateSummary,
  { query, scope }: CandidateSearchState,
) => {
  const term = query.trim().toLowerCase();
  if (!term) return true;

  const matchesName = candidate.full_name.toLowerCase().includes(term);
  const matchesProfession = (candidate.profession ?? "")
    .toLowerCase()
    .includes(term);
  const matchesSkill = candidate.skills.some((skill) =>
    skill.toLowerCase().includes(term),
  );

  if (scope === "name") return matchesName;
  if (scope === "profession") return matchesProfession;
  if (scope === "skill") return matchesSkill;
  return matchesName || matchesProfession || matchesSkill;
};

type Props = {
  candidates: CandidateSummary[];
  search: CandidateSearchState;
  onSearchChange: (search: CandidateSearchState) => void;
  onSelect: (candidate: CandidateSummary) => void;
  className?: string;
};

const DropdownMenu08 = ({
  candidates,
  search,
  onSearchChange,
  onSelect,
  className,
}: Props) => {
  const { t } = useLocalization();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const showResults = search.query.trim() !== "" || search.scope !== "all";

  const counts = new Map<string, number>();
  for (const candidate of candidates) {
    const profession = candidate.profession?.trim();
    if (profession) counts.set(profession, (counts.get(profession) ?? 0) + 1);
  }
  const trending = [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TRENDING_COUNT)
    .map(([profession]) => profession);

  const rows: Row[] = showResults
    ? candidates
        .filter((candidate) => matchesCandidateSearch(candidate, search))
        .map((candidate) => ({
          id: `result-${candidate.id}`,
          label: candidate.full_name,
          kind: "result",
          candidate,
        }))
    : [
        ...recent.map((label) => ({
          id: `recent-${label}`,
          label,
          kind: "recent" as const,
        })),
        ...trending.map((label) => ({
          id: `trending-${label}`,
          label,
          kind: "trending" as const,
          scope: "profession" as const,
        })),
      ];

  const close = () => {
    setOpen(false);
    setActive(0);
  };

  const selectRow = (row: Row) => {
    if (row.kind === "result" && row.candidate) {
      setRecent((prev) =>
        [row.label, ...prev.filter((label) => label !== row.label)].slice(
          0,
          MAX_RECENT,
        ),
      );
      onSelect(row.candidate);
      close();
      return;
    }
    onSearchChange({ query: row.label, scope: row.scope ?? search.scope });
    setActive(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((prev) => Math.min(prev + 1, rows.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((prev) => Math.max(prev - 1, 0));
    }
    if (e.key === "Enter" && rows[active]) {
      selectRow(rows[active]);
    }
  };

  const rowClass = (index: number) =>
    cn(
      "h-auto min-w-0 flex-1 justify-start gap-3 rounded-lg px-3 py-2 text-start cursor-pointer",
      active === index && "bg-accent",
    );

  return (
    <div className={cn("relative flex w-full items-start justify-center px-4", className)}>
      <div className="flex w-full justify-center">
        <div
          style={{ borderRadius: open ? 24 : 9999 }}
          className={cn(
            "relative w-full overflow-hidden border border-border",
            open &&
              "absolute start-0 top-0 z-50 w-[min(28rem,calc(100vw-2rem))] bg-background shadow-lg",
          )}
        >
          {!open ? (
            <div key="trigger">
              <Button
                variant="ghost"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                className="h-12 w-full justify-start gap-3 rounded-full px-5 font-normal text-muted-foreground hover:bg-transparent hover:text-muted-foreground dark:hover:bg-transparent cursor-pointer"
              >
                <Search className="size-5 shrink-0" />
                <span className="truncate text-base">
                  {search.query || t("Search candidates...")}
                </span>
              </Button>
            </div>
          ) : (
            <div key="content">
              <div className="flex items-center gap-2 p-3">
                <InputGroup className="h-10 rounded-full">
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput
                    autoFocus
                    value={search.query}
                    onChange={(e) => {
                      onSearchChange({ ...search, query: e.target.value });
                      setActive(0);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={t("Search name, profession or skill...")}
                  />
                  <AnimatePresence>
                    {search.query && (
                      <InputGroupAddon align="inline-end">
                        <motion.div
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          <InputGroupButton
                            size="icon-xs"
                            className="cursor-pointer"
                            onClick={() => {
                              onSearchChange({ ...search, query: "" });
                              setActive(0);
                            }}
                          >
                            <X />
                            <span className="sr-only">{t("Clear search")}</span>
                          </InputGroupButton>
                        </motion.div>
                      </InputGroupAddon>
                    )}
                  </AnimatePresence>
                </InputGroup>
                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...SPRING, delay: 0.05 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer"
                    onClick={close}
                  >
                    <ChevronUp className="size-4" />
                    <span className="sr-only">{t("Close search")}</span>
                  </Button>
                </motion.div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 px-3 pb-3">
                {SCOPES.map((item, index) => (
                  <motion.div
                    key={item.value}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...SPRING, delay: 0.05 + index * 0.04 }}
                  >
                    <Button
                      variant={search.scope === item.value ? "default" : "ghost"}
                      size="sm"
                      onClick={() => {
                        onSearchChange({ ...search, scope: item.value });
                        setActive(0);
                      }}
                      className="rounded-full cursor-pointer"
                    >
                      {t(item.label)}
                    </Button>
                  </motion.div>
                ))}
              </div>

              <Separator />

              <ScrollArea className="**:data-[slot=scroll-area-viewport]:max-h-72">
                <div className="p-2">
                  {showResults ? (
                    <AnimatePresence initial={false}>
                      {rows.length > 0 ? (
                        rows.map((row, index) => (
                          <motion.div
                            key={row.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -24 }}
                            transition={{ ...SPRING, delay: index * 0.03 }}
                          >
                            <Button
                              variant="ghost"
                              onMouseEnter={() => setActive(index)}
                              onClick={() => selectRow(row)}
                              className={cn(rowClass(index), "w-full")}
                            >
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border">
                                <Search className="size-4" />
                              </span>
                              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                                <span className="truncate text-sm font-medium">
                                  {row.label}
                                </span>
                                <span className="truncate text-xs font-normal text-muted-foreground">
                                  {row.candidate?.profession ?? t("Candidate")}
                                </span>
                              </span>
                              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                            </Button>
                          </motion.div>
                        ))
                      ) : (
                        <motion.div
                          key="empty"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center gap-2 px-6 py-10 text-center"
                        >
                          <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                            <SearchX className="size-5 text-muted-foreground" />
                          </span>
                          <p className="text-sm font-medium text-popover-foreground">
                            {t("No candidates found")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("Try a different keyword or category.")}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {recent.length > 0 && (
                        <div className="flex flex-col">
                          <div className="flex items-center justify-between px-3 py-1">
                            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                              {t("Recent")}
                            </span>
                            <Button
                              variant="ghost"
                              size="xs"
                              className="cursor-pointer"
                              onClick={() => setRecent([])}
                            >
                              {t("Clear all")}
                            </Button>
                          </div>
                          <AnimatePresence initial={false}>
                            {recent.map((label, index) => (
                              <motion.div
                                key={label}
                                layout
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -24 }}
                                transition={{
                                  ...SPRING,
                                  delay: index * 0.03,
                                }}
                                className="flex items-center gap-1"
                              >
                                <Button
                                  variant="ghost"
                                  onMouseEnter={() => setActive(index)}
                                  onClick={() => selectRow(rows[index])}
                                  className={rowClass(index)}
                                >
                                  <Clock className="size-4 text-muted-foreground" />
                                  <span className="truncate text-sm">
                                    {label}
                                  </span>
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  className="cursor-pointer"
                                  onClick={() =>
                                    setRecent((prev) =>
                                      prev.filter((item) => item !== label),
                                    )
                                  }
                                >
                                  <X className="size-4 text-muted-foreground" />
                                  <span className="sr-only">{t("Remove ${label}", { label })}</span>
                                </Button>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      )}

                      {trending.length > 0 && (
                        <div className="flex flex-col">
                          <div className="px-3 py-1">
                            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                              {t("Popular professions")}
                            </span>
                          </div>
                          {trending.map((label, index) => {
                            const rowIndex = recent.length + index;
                            return (
                              <motion.div
                                key={label}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  ...SPRING,
                                  delay: 0.1 + index * 0.03,
                                }}
                              >
                                <Button
                                  variant="ghost"
                                  onMouseEnter={() => setActive(rowIndex)}
                                  onClick={() => selectRow(rows[rowIndex])}
                                  className={cn(rowClass(rowIndex), "w-full")}
                                >
                                  <TrendingUp className="size-4 text-teal-400" />
                                  <span className="truncate text-sm">
                                    {label}
                                  </span>
                                </Button>
                              </motion.div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </ScrollArea>

              <Separator />

              <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Kbd>
                      <ArrowUp />
                    </Kbd>
                    <Kbd>
                      <ArrowDown />
                    </Kbd>
                    {t("Navigate")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Kbd>
                      <CornerDownLeft />
                    </Kbd>
                    {t("Select")}
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <Kbd>Esc</Kbd>
                  {t("Close")}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DropdownMenu08;
