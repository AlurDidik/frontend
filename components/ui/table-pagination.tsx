'use client'

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

export type TablePaginationProps = {
  page: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
  summaryLabel?: (start: number, end: number, total: number) => string
  previousLabel?: string
  nextLabel?: string
}

function getPageNumbers(current: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages: Array<number | 'ellipsis'> = [1]
  if (current > 3) pages.push('ellipsis')
  const start = Math.max(2, current - 1)
  const end = Math.min(totalPages - 1, current + 1)
  for (let p = start; p <= end; p++) pages.push(p)
  if (current < totalPages - 2) pages.push('ellipsis')
  pages.push(totalPages)
  return pages
}

/** Reusable table pagination bar with item range summary and page controls. */
export function TablePagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  summaryLabel = (start, end, total) => `Menampilkan ${start}–${end} dari ${total} data`,
  previousLabel = 'Sebelumnya',
  nextLabel = 'Berikutnya',
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalItems === 0) return null

  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize + 1
  const end = Math.min(totalItems, safePage * pageSize)
  const pages = getPageNumbers(safePage, totalPages)

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-4 sm:flex-row">
      <p className="text-xs tabular-nums text-muted-foreground">
        {summaryLabel(start, end, totalItems)}
      </p>

      {totalPages > 1 ? (
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#prev"
                text={previousLabel}
                aria-disabled={safePage <= 1}
                className={safePage <= 1 ? 'pointer-events-none opacity-50' : ''}
                onClick={(e) => {
                  e.preventDefault()
                  if (safePage > 1) onPageChange(safePage - 1)
                }}
              />
            </PaginationItem>

            {pages.map((item, idx) =>
              item === 'ellipsis' ? (
                <PaginationItem key={`ellipsis-${idx}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <PaginationLink
                    href={`#page-${item}`}
                    isActive={item === safePage}
                    className="tabular-nums"
                    onClick={(e) => {
                      e.preventDefault()
                      onPageChange(item)
                    }}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              )
            )}

            <PaginationItem>
              <PaginationNext
                href="#next"
                text={nextLabel}
                aria-disabled={safePage >= totalPages}
                className={safePage >= totalPages ? 'pointer-events-none opacity-50' : ''}
                onClick={(e) => {
                  e.preventDefault()
                  if (safePage < totalPages) onPageChange(safePage + 1)
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}
    </div>
  )
}
