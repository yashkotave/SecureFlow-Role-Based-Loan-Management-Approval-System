import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  page: number
  totalPages: number
  totalElements: number
  size: number
  onPageChange: (page: number) => void
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  size,
  onPageChange,
}: PaginationProps) {
  const start = totalElements === 0 ? 0 : page * size + 1
  const end = Math.min((page + 1) * size, totalElements)
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">
        {start}–{end} of {totalElements}
      </p>
      <div className="flex items-center gap-2">
        <button
          aria-label="Previous page"
          className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-muted hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
          type="button"
        >
          <ChevronLeft size={17} />
        </button>
        <span className="min-w-16 text-center text-sm text-muted">
          Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
        </span>
        <button
          aria-label="Next page"
          className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-muted hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
          type="button"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </nav>
  )
}
