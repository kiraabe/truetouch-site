"use client"

import * as React from "react"

import { PaginationNav } from "@/components/landing/pagination-nav"
import { Section } from "@/components/landing/section"
import { Button } from "@/components/ui/button"
import { DbImage } from "@/components/ui/db-image"
import { Skeleton } from "@/components/ui/skeleton"
import { CandidateProfileDialog } from "@/components/shadcn-space/blocks/product-category-04/candidate-profile-dialog"
import DropdownMenu08, {
  matchesCandidateSearch,
  type CandidateSearchState,
} from "@/components/shadcn-space/dropdown-menu/dropdown-menu-08"
import DropdownMenu09, {
  EMPTY_CANDIDATE_FILTERS,
  matchesCandidateFilters,
  type CandidateFilters,
} from "@/components/shadcn-space/dropdown-menu/dropdown-menu-09"
import { useApi } from "@/hooks/use-api"
import { getCandidates, type CandidateSummary } from "@/lib/api"
import { useLocalization } from "@/lib/localization"

const PAGE_SIZE = 12
const MAX_FETCH = 500

type SortOption = "name-asc" | "name-desc" | "profession-asc"

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "name-asc", label: "Name (A–Z)" },
  { value: "name-desc", label: "Name (Z–A)" },
  { value: "profession-asc", label: "Profession (A–Z)" },
]

const candidateDetail = (candidate: CandidateSummary) =>
  [
    candidate.profession,
    candidate.nationality,
    candidate.location,
    candidate.skills.length ? candidate.skills.join(", ") : null,
  ]
    .filter((value): value is string => Boolean(value?.trim()))
    .join(" · ")

export default function CandidatesPage() {
  const { locale, t } = useLocalization()
  const [search, setSearch] = React.useState<CandidateSearchState>({ query: "", scope: "all" })
  const [filters, setFilters] = React.useState<CandidateFilters>(EMPTY_CANDIDATE_FILTERS)
  const [sort, setSort] = React.useState<SortOption>("name-asc")
  const [page, setPage] = React.useState(1)
  const [selected, setSelected] = React.useState<CandidateSummary | null>(null)
  const [retry, setRetry] = React.useState(0)
  const { data, error, loading } = useApi(
    () => getCandidates({ limit: MAX_FETCH }, locale),
    [retry, locale]
  )

  const all = data?.data ?? []
  const failed = Boolean(error)

  const visible = all
    .filter((candidate) => matchesCandidateFilters(candidate, filters) && matchesCandidateSearch(candidate, search))
    .sort((a, b) => {
      if (sort === "name-desc") return b.full_name.localeCompare(a.full_name)
      if (sort === "profession-asc")
        return (a.profession ?? "").localeCompare(b.profession ?? "") || a.full_name.localeCompare(b.full_name)
      return a.full_name.localeCompare(b.full_name)
    })

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const rangeStart = visible.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, visible.length)

  const listTopRef = React.useRef<HTMLDivElement>(null)
  const changePage = (next: number) => {
    setPage(next)
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const updateSearch = (next: CandidateSearchState) => {
    setSearch(next)
    setPage(1)
  }
  const updateFilters = (next: CandidateFilters) => {
    setFilters(next)
    setPage(1)
  }
  const updateSort = (next: SortOption) => {
    setSort(next)
    setPage(1)
  }

  return (
    <>
      <section className="border-b px-4 pb-12 pt-32 sm:px-6 sm:pt-36 md:pb-16 md:pt-40 lg:px-8">
        <div className="hero-in mx-auto max-w-6xl text-center">
          <h1 className="text-balance text-4xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl lg:text-[56px]">
            {t("Our candidates")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
            {t("Vetted, skilled professionals from Asia and Africa, ready for placement.")}
          </p>
        </div>
      </section>

      <Section className="py-16 sm:py-20">
        <div ref={listTopRef} className="scroll-mt-28 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{t("AVAILABLE CANDIDATES")}</p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight">{t("Browse candidates")}</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-end">
            Search by name, profession, or skill, then narrow the list by country, skill level, and age.
          </p>
        </div>

        <div className="mt-8 flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <DropdownMenu08
            candidates={all}
            search={search}
            onSearchChange={updateSearch}
            onSelect={setSelected}
            className="px-0 sm:w-96 lg:w-[32rem]"
          />
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
            <DropdownMenu09
              candidates={all}
              value={filters}
              onChange={updateFilters}
              matchCount={visible.length}
              className="px-0 sm:w-44"
            />
            <select
              value={sort}
              onChange={(e) => updateSort(e.target.value as SortOption)}
              aria-label={t("Sort candidates")}
              className="h-10 w-full rounded-full border border-input bg-background px-4 text-sm text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto lg:min-w-44"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.label)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!loading && !failed && visible.length > 0 && (
          <p className="mt-6 text-sm text-muted-foreground">
            {t("Showing ${start}–${end} of ${total} candidates", { start: rangeStart, end: rangeEnd, total: visible.length })}
          </p>
        )}

        <div aria-busy={loading} className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading &&
            Array.from({ length: PAGE_SIZE }, (_, index) => (
              <Skeleton key={index} className="aspect-[3/4] w-full rounded-xl" />
            ))}
          {!loading &&
            pageItems.map((candidate) => (
              <div key={candidate.id} className="group">
                <button
                  type="button"
                  onClick={() => setSelected(candidate)}
                  aria-label={t("View ${candidate.name} profile", { "candidate.name": candidate.full_name })}
                  className="flex w-full cursor-pointer flex-col items-center gap-4 rounded-xl text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-muted">
                    <DbImage
                      src={candidate.profile_picture_url}
                      alt={candidate.full_name}
                      hideIfBroken
                      className="h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-base font-medium text-foreground">{candidate.full_name}</p>
                    {candidateDetail(candidate) && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">{candidateDetail(candidate)}</p>
                    )}
                  </div>
                </button>
              </div>
            ))}
        </div>

        {!loading && failed && (
          <div className="mt-10 text-center">
            <p className="mb-3 text-sm text-destructive">{t("Could not load candidates.")}</p>
            <Button variant="outline" onClick={() => setRetry((attempt) => attempt + 1)}>
              {t("Try again")}
            </Button>
          </div>
        )}
        {!loading && !failed && visible.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground" role="status">
            {all.length === 0 ? t("No candidates are currently available.") : t("No candidates match your search.")}
          </p>
        )}
        {!loading && !failed && pageCount > 1 && (
          <PaginationNav page={currentPage} pageCount={pageCount} onPageChange={changePage} label="Candidate pagination" />
        )}
      </Section>

      <CandidateProfileDialog candidate={selected} onClose={() => setSelected(null)} />
    </>
  )
}
