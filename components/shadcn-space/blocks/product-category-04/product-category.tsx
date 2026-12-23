"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { getCandidates } from "@/lib/api";
import type { CandidateSummary } from "@/lib/api";
import { cn } from "@/lib/utils";
import { CandidateProfileDialog } from "./candidate-profile-dialog";

interface Candidate {
  id: string;
  name: string;
  profession: string;
  detail: string;
  image: string;
  source?: CandidateSummary;
}

type SortOption = "name-asc" | "name-desc" | "profession-asc";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "name-asc", label: "Name (A–Z)" },
  { value: "name-desc", label: "Name (Z–A)" },
  { value: "profession-asc", label: "Profession (A–Z)" },
];

// Placeholder profiles shown when no live candidates are available; not real people.
const placeholderSummaries: CandidateSummary[] = [
  {
    id: "sample-1",
    full_name: "Placeholder Candidate 1",
    profession: "Household",
    nationality: "Filipino",
    profile_picture_url: "/images/industry-domestic.jpg",
  },
  {
    id: "sample-2",
    full_name: "Placeholder Candidate 2",
    profession: "Childcare",
    nationality: "Kenyan",
    profile_picture_url: "/images/industry-childcare.jpg",
  },
  {
    id: "sample-3",
    full_name: "Placeholder Candidate 3",
    profession: "Culinary",
    nationality: "Indonesian",
    profile_picture_url: "/images/industry-culinary.jpg",
  },
  {
    id: "sample-4",
    full_name: "Placeholder Candidate 4",
    profession: "Healthcare",
    nationality: "Indian",
    profile_picture_url: "/images/industry-healthcare.jpg",
  },
  {
    id: "sample-5",
    full_name: "Placeholder Candidate 5",
    profession: "Skilled Work",
    nationality: "Nepali",
    profile_picture_url: "/images/industry-skilled.jpg",
  },
];

const sampleCandidates: Candidate[] = placeholderSummaries.map((s) => ({
  id: s.id,
  name: s.full_name,
  profession: s.profession ?? "",
  detail: [s.profession, s.nationality].filter(Boolean).join(" · "),
  image: s.profile_picture_url,
  source: s,
}));

const ALL = "All";
const ease = [0.21, 0.47, 0.32, 0.98] as const;
const loadCandidates = () => getCandidates({ limit: 12 });

const CandidateCardButton = ({
  candidate,
  onSelect,
}: {
  candidate: Candidate;
  onSelect: (source: CandidateSummary) => void;
}) => {
  const content = (
    <>
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={candidate.image}
          alt={candidate.name}
          loading="lazy"
          className="h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.02]"
        />
      </div>
      <div className="text-center">
        <p className="text-base font-medium text-foreground">
          {candidate.name}
        </p>
        <p className="text-sm text-muted-foreground">
          {candidate.detail}
        </p>
      </div>
    </>
  );

  if (!candidate.source) {
    return <div className="flex flex-col items-center gap-4">{content}</div>;
  }

  const source = candidate.source;
  return (
    <button
      type="button"
      onClick={() => onSelect(source)}
      aria-label={`View ${candidate.name} profile`}
      className="flex w-full cursor-pointer flex-col items-center gap-4 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {content}
    </button>
  );
};

const Candidates = () => {
  const [activeFilter, setActiveFilter] = useState(ALL);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("name-asc");
  const [selected, setSelected] = useState<CandidateSummary | null>(null);
  const { data, loading } = useApi(loadCandidates);

  const live: Candidate[] = (data?.data ?? []).map((c) => ({
    id: c.id,
    name: c.full_name,
    profession: c.profession?.trim() ?? "",
    detail: [c.profession, c.nationality].filter(Boolean).join(" · "),
    image: c.profile_picture_url,
    source: c,
  }));
  const candidates = loading ? [] : live.length ? live : sampleCandidates;
  const filters = [
    ALL,
    ...new Set(candidates.map((c) => c.profession).filter(Boolean)),
  ].slice(0, 6);

  const search = query.trim().toLowerCase();
  const visible = candidates
    .filter((c) => activeFilter === ALL || c.profession === activeFilter)
    .filter(
      (c) =>
        !search ||
        c.name.toLowerCase().includes(search) ||
        c.profession.toLowerCase().includes(search),
    )
    .sort((a, b) => {
      if (sort === "name-desc") return b.name.localeCompare(a.name);
      if (sort === "profession-asc")
        return a.profession.localeCompare(b.profession) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });

  return (
    <section
      id="candidates"
      className="scroll-mt-16 border-t py-12 md:py-20 lg:py-24 bg-background overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
        <div className="flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-5 text-center w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="space-y-1"
            >
              <h2 className="text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl lg:text-5xl">
                Meet our Candidates
              </h2>
              <p className="text-muted-foreground">
                Browse by profession, then tell us who you need.
              </p>
            </motion.div>

            {/* Centered Filters */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease }}
              className="flex min-h-9 flex-wrap justify-center gap-2"
            >
              {!loading &&
                filters.map((filter) => (
                  <Button
                    key={filter}
                    variant={activeFilter === filter ? "default" : "outline"}
                    aria-pressed={activeFilter === filter}
                    onClick={() => setActiveFilter(filter)}
                    className={cn(
                      "rounded-lg px-5 h-9 text-sm font-medium transition-all duration-200 cursor-pointer",
                      activeFilter === filter
                        ? "bg-foreground text-background hover:bg-foreground/90 border-transparent"
                        : "border-border text-foreground hover:bg-accent dark:bg-background dark:border-border",
                    )}
                  >
                    {filter}
                  </Button>
                ))}
            </motion.div>

            {/* Search and Sort */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease }}
              className="flex w-full max-w-xl flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or profession"
                  aria-label="Search candidates"
                  className="h-9 pl-9"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                aria-label="Sort candidates"
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </motion.div>
          </div>

          {/* Responsive Grid */}
          <div className="w-full">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {loading &&
                Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="aspect-[3/4] w-full rounded-xl" />
                ))}
              {visible.map((candidate, index) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.2 + Math.min(index, 4) * 0.1,
                    ease,
                  }}
                  className="group"
                >
                  <CandidateCardButton
                    candidate={candidate}
                    onSelect={setSelected}
                  />
                </motion.div>
              ))}
            </div>
            {!loading && visible.length === 0 && (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No candidates match your search.
              </p>
            )}
          </div>

          {/* Centered Footer Action */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6, ease }}
          >
            <Link
              href="/contact/"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 px-6 rounded-lg font-medium border-border group hover:bg-accent dark:bg-background dark:border-border",
              )}
            >
              Request candidates
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </div>
      <CandidateProfileDialog
        candidate={selected}
        onClose={() => setSelected(null)}
      />
    </section>
  );
};

export default Candidates;
