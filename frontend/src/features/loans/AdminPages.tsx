import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Loan, LoanStatus } from '@/api/types'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { Skeleton, TableSkeleton } from '@/components/ui/Skeleton'
import { Table, type TableColumn } from '@/components/ui/Table'
import { LoanReviewModal } from '@/features/loans/LoanReviewModal'
import { LoanStatusBadge } from '@/features/loans/LoanStatusBadge'
import { useAdminLoans, useAdminStats } from '@/features/loans/hooks'
import { formatCurrency, formatDate } from '@/lib/formatters'

const pageSize = 10
const statusOptions = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'PENDING', label: 'Pending review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

type SortOrder = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'
const sortOptions = [
  { value: 'date-desc', label: 'Newest first' },
  { value: 'date-asc', label: 'Oldest first' },
  { value: 'amount-desc', label: 'Amount: high to low' },
  { value: 'amount-asc', label: 'Amount: low to high' },
]

export function AdminDashboardPage() {
  const stats = useAdminStats()
  const pending = useAdminLoans({ status: 'PENDING', page: 0, size: 5 })
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeading
        eyebrow="Administration"
        title="Loan review overview"
        description="Loan applications awaiting review and current portfolio totals."
        action={
          <ButtonLink to="/admin/applications" variant="secondary">
            All applications <ArrowRight size={15} />
          </ButtonLink>
        }
      />

      <section
        aria-label="Loan portfolio statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {stats.isPending ? (
          Array.from({ length: 5 }, (_, index) => (
            <Skeleton className="h-32 rounded-xl" key={index} />
          ))
        ) : stats.isError ? (
          <div className="sm:col-span-2 xl:col-span-5">
            <ErrorState
              title="Portfolio statistics unavailable"
              message={stats.error.message}
              onRetry={() => void stats.refetch()}
            />
          </div>
        ) : (
          <>
            <StatCard label="Total applications" value={stats.data.total.toString()} />
            <StatCard label="Awaiting review" value={stats.data.pending.toString()} />
            <StatCard label="Approved" value={stats.data.approved.toString()} />
            <StatCard label="Rejected" value={stats.data.rejected.toString()} />
            <StatCard
              label="Total approved amount"
              value={formatCurrency(stats.data.totalApprovedAmount)}
              compact
            />
          </>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            Action required
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
            Loan applications awaiting review
          </h2>
        </div>
        {pending.isPending ? (
          <TableSkeleton rows={3} />
        ) : pending.isError ? (
          <ErrorState
            title="Review queue unavailable"
            message={pending.error.message}
            onRetry={() => void pending.refetch()}
          />
        ) : pending.data.content.length === 0 ? (
          <EmptyState
            title="No applications are awaiting review"
            description="New pending applications will appear in this queue."
          />
        ) : (
          <Card padded={false}>
            <div className="divide-y divide-line">
              {pending.data.content.map((loan) => (
                <button
                  type="button"
                  key={loan.id}
                  onClick={() => setSelectedLoan(loan)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">
                      {loan.applicantName}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      {loan.applicantEmail} · {loan.purpose}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-ink">
                      {formatCurrency(loan.amount)}
                    </span>
                    <ArrowRight size={16} className="text-muted" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
            <div className="border-t border-line px-5 py-3">
              <Link
                to="/admin/applications"
                className="text-sm font-medium text-accent hover:underline"
              >
                Open all applications
              </Link>
            </div>
          </Card>
        )}
      </section>
      <LoanReviewModal loan={selectedLoan} onClose={() => setSelectedLoan(null)} />
    </div>
  )
}

export function AdminApplicationsPage() {
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState<'ALL' | LoanStatus>('ALL')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortOrder>('date-desc')
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const query = useAdminLoans({
    status: status === 'ALL' ? undefined : status,
    page,
    size: pageSize,
  })

  const visibleLoans = useMemo(() => {
    const filter = search.trim().toLocaleLowerCase()
    return [...(query.data?.content ?? [])]
      .filter(
        (loan) =>
          filter.length === 0 ||
          loan.applicantName.toLocaleLowerCase().includes(filter) ||
          loan.applicantEmail.toLocaleLowerCase().includes(filter),
      )
      .sort((left, right) => {
        switch (sort) {
          case 'date-asc':
            return Date.parse(left.appliedAt) - Date.parse(right.appliedAt)
          case 'amount-desc':
            return right.amount - left.amount
          case 'amount-asc':
            return left.amount - right.amount
          case 'date-desc':
            return Date.parse(right.appliedAt) - Date.parse(left.appliedAt)
        }
      })
  }, [query.data?.content, search, sort])

  const columns: TableColumn<Loan>[] = [
    {
      header: 'Applicant',
      cell: (loan) => (
        <span className="block min-w-48">
          <span className="block font-medium text-ink">{loan.applicantName}</span>
          <span className="mt-0.5 block text-xs text-muted">{loan.applicantEmail}</span>
        </span>
      ),
    },
    {
      header: 'Purpose',
      cell: (loan) => <span className="block max-w-56 truncate">{loan.purpose}</span>,
    },
    {
      header: 'Amount',
      cell: (loan) => (
        <span className="whitespace-nowrap font-medium">{formatCurrency(loan.amount)}</span>
      ),
    },
    { header: 'Applied', cell: (loan) => formatDate(loan.appliedAt) },
    { header: 'Status', cell: (loan) => <LoanStatusBadge status={loan.status} /> },
    {
      header: 'Review',
      cell: (loan) => (
        <button
          type="button"
          className="font-medium text-accent hover:underline"
          onClick={() => setSelectedLoan(loan)}
        >
          {loan.status === 'PENDING' ? 'Review' : 'Details'}
        </button>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeading
        eyebrow="Administration"
        title="All applications"
        description="Search applicants, filter by decision status, and review application details."
      />
      <Card className="space-y-5">
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_190px_210px]">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-[42px] text-muted"
              size={16}
            />
            <Input
              label="Search applicants"
              type="search"
              placeholder="Name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            label="Status"
            value={status}
            onChange={(event) => {
              setPage(0)
              setStatus(event.target.value as 'ALL' | LoanStatus)
            }}
            options={statusOptions}
          />
          <Select
            label="Sort by"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOrder)}
            options={sortOptions}
          />
        </div>
        <p aria-live="polite" className="text-xs text-muted">
          Search applies to the currently loaded page.
        </p>

        {query.isPending ? (
          <TableSkeleton />
        ) : query.isError ? (
          <ErrorState
            title="Applications unavailable"
            message={query.error.message}
            onRetry={() => void query.refetch()}
          />
        ) : visibleLoans.length === 0 ? (
          <EmptyState
            title={search ? 'No applicants match this search' : 'No applications found'}
            description={
              search
                ? 'Try another name or email address.'
                : 'Applications matching this status will appear here.'
            }
            action={
              search ? (
                <Button variant="secondary" onClick={() => setSearch('')}>
                  Clear search
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="hidden md:block">
              <Table columns={columns} rows={visibleLoans} getRowKey={(loan) => loan.id} />
            </div>
            <div className="space-y-2 md:hidden">
              {visibleLoans.map((loan) => (
                <button
                  type="button"
                  key={loan.id}
                  onClick={() => setSelectedLoan(loan)}
                  className="w-full rounded-lg border border-line bg-white p-4 text-left hover:border-accent/40"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">
                        {loan.applicantName}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted">
                        {loan.applicantEmail}
                      </span>
                    </span>
                    <LoanStatusBadge status={loan.status} />
                  </span>
                  <span className="mt-3 block truncate text-sm text-muted">{loan.purpose}</span>
                  <span className="mt-2 flex justify-between text-sm font-medium text-ink">
                    {formatCurrency(loan.amount)}{' '}
                    <span className="font-normal text-muted">{formatDate(loan.appliedAt)}</span>
                  </span>
                </button>
              ))}
            </div>
            <Pagination
              page={query.data.page}
              size={query.data.size}
              totalElements={query.data.totalElements}
              totalPages={query.data.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
      <LoanReviewModal loan={selectedLoan} onClose={() => setSelectedLoan(null)} />
    </div>
  )
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>
      </div>
      {action}
    </header>
  )
}

function StatCard({
  label,
  value,
  compact = false,
}: {
  label: string
  value: string
  compact?: boolean
}) {
  return (
    <Card>
      <p className="min-h-10 text-sm font-medium text-muted">{label}</p>
      <p
        className={`${compact ? 'mt-2 text-xl' : 'mt-3 text-3xl'} font-semibold tracking-tight text-ink`}
      >
        {value}
      </p>
    </Card>
  )
}
