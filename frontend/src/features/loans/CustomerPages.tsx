import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { ReactNode } from 'react'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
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
import { useToast } from '@/components/ui/Toast'
import { Textarea } from '@/components/ui/Textarea'
import { LoanStatusBadge } from '@/features/loans/LoanStatusBadge'
import { useAllMyLoans, useApplyLoan, useMyLoan } from '@/features/loans/hooks'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/formatters'
import { parseAppError } from '@/lib/app-error'

const pageSize = 10
const statuses: LoanStatus[] = ['PENDING', 'APPROVED', 'REJECTED']
const statusOptions = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'PENDING', label: 'Pending review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

const applicationSchema = z.object({
  amount: z
    .number({ message: 'Enter an amount.' })
    .positive('Amount must be greater than zero.')
    .max(1_000_000, 'Amount cannot exceed ₹10,00,000.'),
  purpose: z
    .string()
    .trim()
    .min(5, 'Purpose must be at least 5 characters.')
    .max(255, 'Purpose cannot exceed 255 characters.'),
})

type ApplicationValues = z.infer<typeof applicationSchema>

export function CustomerOverviewPage() {
  const { data: loans, isPending, isError, error, refetch } = useAllMyLoans()
  const sortedLoans = useMemo(
    () => [...(loans ?? [])].sort((a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt)),
    [loans],
  )

  if (isPending) return <CustomerOverviewSkeleton />
  if (isError)
    return (
      <ErrorState
        title="Overview unavailable"
        message={error.message}
        onRetry={() => void refetch()}
      />
    )

  const counts = Object.fromEntries(
    statuses.map((status) => [status, loans.filter((loan) => loan.status === status).length]),
  ) as Record<LoanStatus, number>
  const recent = sortedLoans.slice(0, 5)

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeading
        eyebrow="Customer overview"
        title="Loan applications"
        description="A current view of your applications and their review status."
        action={
          <ButtonLink to="/app/apply">
            <Plus size={16} /> Apply for a loan
          </ButtonLink>
        }
      />

      <section aria-label="Loan applications by status" className="grid gap-4 sm:grid-cols-3">
        {statuses.map((status) => (
          <Link key={status} to={`/app/loans?status=${status}`}>
            <Card className="h-full transition hover:border-accent/40">
              <p className="text-sm font-medium text-muted">{statusLabel(status)}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
                {counts[status]}
              </p>
              <p className="mt-2 text-xs text-muted">applications</p>
            </Card>
          </Link>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">
              Recent activity
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
              Recent applications
            </h2>
          </div>
          {recent.length > 0 && (
            <Link
              to="/app/loans"
              className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
            >
              View all <ArrowRight size={15} />
            </Link>
          )}
        </div>
        {recent.length === 0 ? (
          <EmptyState
            title="No loan applications yet"
            description="When you submit an application, its status and details will appear here."
            action={
              <ButtonLink to="/app/apply">
                <Plus size={16} /> Apply for a loan
              </ButtonLink>
            }
          />
        ) : (
          <LoanRows loans={recent} />
        )}
      </section>
    </div>
  )
}

export function CustomerLoansPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusQuery = searchParams.get('status') ?? 'ALL'
  const status = statuses.includes(statusQuery as LoanStatus) ? (statusQuery as LoanStatus) : 'ALL'
  const [page, setPage] = useState(0)
  const query = useAllMyLoans()

  const filteredLoans = useMemo(() => {
    const source = query.data ?? []
    return source
      .filter((loan) => status === 'ALL' || loan.status === status)
      .sort((a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt))
  }, [query.data, status])
  const totalPages = Math.ceil(filteredLoans.length / pageSize)
  const visibleLoans = filteredLoans.slice(page * pageSize, (page + 1) * pageSize)

  const updateStatus = (value: string) => {
    setPage(0)
    if (value === 'ALL') setSearchParams({})
    else setSearchParams({ status: value })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeading
        eyebrow="Customer workspace"
        title="My loans"
        description="View your applications, requested amounts, and current decisions."
        action={
          <ButtonLink to="/app/apply">
            <Plus size={16} /> Apply for a loan
          </ButtonLink>
        }
      />
      <Card className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-semibold text-ink">Applications</h2>
            <p className="mt-1 text-sm text-muted">
              Filter and open an application to see its full history.
            </p>
          </div>
          <div className="w-full sm:max-w-56">
            <Select
              label="Status filter"
              value={status}
              onChange={(event) => updateStatus(event.target.value)}
              options={statusOptions}
            />
          </div>
        </div>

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
            title={
              status === 'ALL'
                ? 'No loan applications yet'
                : `No ${statusLabel(status).toLowerCase()} applications`
            }
            description={
              status === 'ALL'
                ? 'Submit an application to see it listed here.'
                : 'Try another status or view all applications.'
            }
            action={
              status !== 'ALL' ? (
                <Button variant="secondary" onClick={() => updateStatus('ALL')}>
                  View all statuses
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <LoanTable loans={visibleLoans} />
            <Pagination
              page={page}
              size={pageSize}
              totalElements={filteredLoans.length}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  )
}

export function ApplyForLoanPage() {
  const navigate = useNavigate()
  const mutation = useApplyLoan()
  const { showToast } = useToast()
  const [formError, setFormError] = useState('')
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { amount: undefined, purpose: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      const loan = await mutation.mutateAsync(values)
      showToast('Your loan application was submitted.', 'success')
      navigate(`/app/loans/${loan.id}`, { replace: true })
    } catch (error) {
      const appError = parseAppError(error)
      for (const [field, message] of Object.entries(appError.fieldErrors)) {
        if (field === 'amount' || field === 'purpose') setError(field, { message })
      }
      setFormError(appError.message)
    }
  })

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/app"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> Overview
      </Link>
      <PageHeading
        eyebrow="New application"
        title="Apply for a loan"
        description="Enter the amount you need and what the loan will be used for."
      />
      <Card>
        {formError && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
          >
            {formError}
          </p>
        )}
        <form className="space-y-5" noValidate onSubmit={onSubmit}>
          <Input
            label="Requested amount (INR)"
            type="number"
            min="0.01"
            max="1000000"
            step="0.01"
            placeholder="e.g. 250000"
            {...register('amount', { valueAsNumber: true })}
            error={errors.amount?.message}
            hint="Minimum ₹0.01 · Maximum ₹10,00,000"
          />
          <Textarea
            label="Loan purpose"
            placeholder="Describe how you plan to use the loan"
            minLength={5}
            maxLength={255}
            {...register('purpose')}
            error={errors.purpose?.message}
          />
          <div className="flex justify-end gap-3 border-t border-line pt-5">
            <ButtonLink to="/app" variant="secondary">
              Cancel
            </ButtonLink>
            <Button busy={isSubmitting || mutation.isPending} type="submit">
              Submit application
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

export function CustomerLoanDetailPage() {
  const { loanId } = useParams()
  const id = Number(loanId)
  const query = useMyLoan(id)

  if (!Number.isSafeInteger(id) || id < 1) {
    return (
      <ErrorState
        title="Invalid loan reference"
        message="The application ID in this address is not valid."
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/app/loans"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> My loans
      </Link>
      {query.isPending ? (
        <DetailSkeleton />
      ) : query.isError ? (
        <ErrorState
          title="Loan details unavailable"
          message={query.error.message}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <LoanDetail loan={query.data} />
      )}
    </div>
  )
}

function LoanDetail({ loan }: { loan: Loan }) {
  const decided = loan.status !== 'PENDING'
  return (
    <>
      <PageHeading
        eyebrow={`Application #${loan.id}`}
        title={loan.purpose}
        description="Application details and decision history."
        action={<LoanStatusBadge status={loan.status} />}
      />
      <Card>
        <h2 className="text-lg font-semibold text-ink">Application details</h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <DetailItem label="Requested amount" value={formatCurrency(loan.amount)} />
          <DetailItem label="Status" value={<LoanStatusBadge status={loan.status} />} />
          <DetailItem label="Purpose" value={loan.purpose} />
          <DetailItem label="Submitted" value={formatDateTime(loan.appliedAt)} />
          <DetailItem label="Last updated" value={formatDateTime(loan.updatedAt)} />
          <DetailItem label="Applicant" value={loan.applicantName} />
          <div className="sm:col-span-2">
            <DetailItem label="Email" value={loan.applicantEmail} />
          </div>
          {loan.remarks && (
            <div className="sm:col-span-2">
              <DetailItem label="Administrator remarks" value={loan.remarks} />
            </div>
          )}
        </dl>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold text-ink">Status timeline</h2>
        <ol className="mt-5 space-y-0">
          <TimelineItem
            title="Application submitted"
            date={formatDateTime(loan.appliedAt)}
            complete
          />
          <TimelineItem
            title={decided ? `Application ${loan.status.toLowerCase()}` : 'Awaiting review'}
            date={decided ? formatDateTime(loan.updatedAt) : 'A decision has not been recorded yet'}
            complete={decided}
            last
          />
        </ol>
      </Card>
    </>
  )
}

function LoanRows({ loans }: { loans: Loan[] }) {
  return (
    <div className="space-y-2 md:hidden">
      {loans.map((loan) => (
        <LoanMobileCard key={loan.id} loan={loan} />
      ))}
    </div>
  )
}

function LoanTable({ loans }: { loans: Loan[] }) {
  const columns: TableColumn<Loan>[] = [
    { header: 'Application', cell: (loan) => <LoanLink loan={loan} /> },
    {
      header: 'Amount',
      cell: (loan) => <span className="font-medium">{formatCurrency(loan.amount)}</span>,
    },
    { header: 'Applied', cell: (loan) => formatDate(loan.appliedAt) },
    { header: 'Status', cell: (loan) => <LoanStatusBadge status={loan.status} /> },
  ]
  return (
    <>
      <div className="hidden md:block">
        <Table columns={columns} rows={loans} getRowKey={(loan) => loan.id} />
      </div>
      <div className="space-y-2 md:hidden">
        {loans.map((loan) => (
          <LoanMobileCard key={loan.id} loan={loan} />
        ))}
      </div>
    </>
  )
}

function LoanLink({ loan }: { loan: Loan }) {
  return (
    <Link
      to={`/app/loans/${loan.id}`}
      className="block min-w-48 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span className="block font-medium text-accent">{loan.purpose}</span>
      <span className="mt-0.5 block text-xs text-muted">Application #{loan.id}</span>
    </Link>
  )
}

function LoanMobileCard({ loan }: { loan: Loan }) {
  return (
    <Link
      to={`/app/loans/${loan.id}`}
      className="block rounded-lg border border-line bg-white p-4 hover:border-accent/40"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block truncate font-medium text-ink">{loan.purpose}</span>
          <span className="mt-1 block text-xs text-muted">
            Application #{loan.id} · {formatDate(loan.appliedAt)}
          </span>
        </span>
        <LoanStatusBadge status={loan.status} />
      </div>
      <span className="mt-3 block text-sm font-semibold text-ink">
        {formatCurrency(loan.amount)}
      </span>
    </Link>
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

function DetailItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{value}</dd>
    </div>
  )
}

function TimelineItem({
  title,
  date,
  complete,
  last = false,
}: {
  title: string
  date: string
  complete: boolean
  last?: boolean
}) {
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!last && <span className="absolute left-[9px] top-5 h-full w-px bg-line" />}
      <span
        className={`relative mt-1 h-5 w-5 shrink-0 rounded-full border-2 ${complete ? 'border-accent bg-accent' : 'border-slate-300 bg-white'}`}
      />
      <div>
        <p className={`text-sm font-medium ${complete ? 'text-ink' : 'text-muted'}`}>{title}</p>
        <p className="mt-1 text-xs text-muted">{date}</p>
      </div>
    </li>
  )
}

function CustomerOverviewSkeleton() {
  return (
    <div
      aria-label="Loading customer overview"
      className="mx-auto max-w-6xl space-y-8"
      role="status"
    >
      <div className="space-y-3">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {statuses.map((status) => (
          <Skeleton className="h-32 rounded-xl" key={status} />
        ))}
      </div>
      <TableSkeleton rows={3} />
      <span className="sr-only">Loading customer overview</span>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div aria-label="Loading loan details" className="space-y-6" role="status">
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-56 rounded-xl" />
      <Skeleton className="h-44 rounded-xl" />
      <span className="sr-only">Loading loan details</span>
    </div>
  )
}

function statusLabel(status: LoanStatus): string {
  if (status === 'PENDING') return 'Pending review'
  return status.charAt(0) + status.slice(1).toLowerCase()
}
