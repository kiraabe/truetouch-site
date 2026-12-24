"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

export function PaginationNav({
  page,
  pageCount,
  onPageChange,
  label,
}: {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  label: string
}) {
  const pageStart = Math.min(Math.max(page - 2, 1), Math.max(pageCount - 4, 1))
  const visiblePages = Array.from({ length: Math.min(pageCount, 5) }, (_, index) => pageStart + index)

  return (
    <nav aria-label={label} className="mt-12 flex flex-wrap items-center justify-center gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        className="rounded-full"
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      {pageStart > 1 && (
        <>
          <PageButton pageNumber={1} currentPage={page} onSelect={onPageChange} />
          {pageStart > 2 && <span className="px-1 text-muted-foreground" aria-hidden="true">…</span>}
        </>
      )}
      {visiblePages.map((pageNumber) => (
        <PageButton key={pageNumber} pageNumber={pageNumber} currentPage={page} onSelect={onPageChange} />
      ))}
      {visiblePages.at(-1)! < pageCount && (
        <>
          {visiblePages.at(-1)! < pageCount - 1 && <span className="px-1 text-muted-foreground" aria-hidden="true">…</span>}
          <PageButton pageNumber={pageCount} currentPage={page} onSelect={onPageChange} />
        </>
      )}
      <Button
        variant="outline"
        size="icon"
        aria-label="Next page"
        disabled={page === pageCount}
        onClick={() => onPageChange(page + 1)}
        className="rounded-full"
      >
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  )
}

function PageButton({
  pageNumber,
  currentPage,
  onSelect,
}: {
  pageNumber: number
  currentPage: number
  onSelect: (page: number) => void
}) {
  const current = pageNumber === currentPage
  return (
    <Button
      variant={current ? "default" : "outline"}
      aria-current={current ? "page" : undefined}
      aria-label={`Page ${pageNumber}`}
      onClick={() => onSelect(pageNumber)}
      className="size-9 rounded-full p-0"
    >
      {pageNumber}
    </Button>
  )
}
