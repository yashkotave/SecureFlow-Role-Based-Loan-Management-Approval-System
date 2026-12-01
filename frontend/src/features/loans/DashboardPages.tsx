import { ArrowUpRight, CircleDollarSign, Clock3, FileCheck2, WalletCards } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Spinner } from '@/components/ui/Spinner'
import { useAuth } from '@/features/auth/AuthContext'
import { useAdminStats, useMyLoans } from '@/features/loans/hooks'
import { formatCurrency } from '@/lib/formatters'

export function CustomerDashboard() {
  const { user } = useAuth()
  const loans = useMyLoans({ page: 0, size: 5 })

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardHeading
        eyebrow="Customer workspace"
        title={`Good to see you, ${user?.fullName.split(' ')[0] ?? 'there'}.`}
        description="Here’s a clear view of where things stand."
      />
      {loans.isPending ? (
        <div className="grid min-h-48 place-items-center">
          <Spinner size="lg" />
        </div>
      ) : loans.isError ? (
        <ErrorState message={loans.error.message} onRetry={() => void loans.refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard
              label="Total applications"
              value={loans.data.totalElements.toString()}
              detail="Across your SecureFlow account"
              icon={<WalletCards size={19} />}
              accent="bg-mint/50 text-forest"
            />
            <MetricCard
              label="Your next step"
              value={loans.data.totalElements === 0 ? 'Start here' : 'Stay in the loop'}
              detail={
                loans.data.totalElements === 0
                  ? 'Your first application is one step away.'
                  : 'We’ll keep your application status up to date.'
              }
              icon={<ArrowUpRight size={19} />}
              accent="bg-sky-100 text-sky-700"
            />
          </div>
          <section className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.16em] text-forest">
                  Your activity
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
                  Recent loan applications
                </h2>
              </div>
            </div>
            {loans.data.content.length === 0 ? (
              <EmptyState
                title="A fresh start"
                description="Your loan applications will appear here when you’re ready to begin."
              />
            ) : (
              <Card padded={false} className="divide-y divide-line">
                {loans.data.content.map((loan) => (
                  <div
                    key={loan.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-paper text-forest">
                        <CircleDollarSign size={19} />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">{loan.purpose}</p>
                        <p className="mt-0.5 text-xs text-muted">Application #{loan.id}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-ink">
                      {formatCurrency(loan.amount)}
                    </span>
                  </div>
                ))}
              </Card>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export function AdminDashboard() {
  const stats = useAdminStats()

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardHeading
        eyebrow="Admin workspace"
        title="Portfolio overview"
        description="A high-level view of applications moving through SecureFlow."
      />
      {stats.isPending ? (
        <div className="grid min-h-48 place-items-center">
          <Spinner size="lg" />
        </div>
      ) : stats.isError ? (
        <ErrorState message={stats.error.message} onRetry={() => void stats.refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="All applications"
            value={stats.data.total.toString()}
            detail="Across all customers"
            icon={<WalletCards size={19} />}
            accent="bg-slate-100 text-slate-700"
          />
          <MetricCard
            label="Awaiting review"
            value={stats.data.pending.toString()}
            detail="Pending a decision"
            icon={<Clock3 size={19} />}
            accent="bg-amber-100 text-amber-700"
          />
          <MetricCard
            label="Approved"
            value={stats.data.approved.toString()}
            detail={formatCurrency(stats.data.totalApprovedAmount) + ' approved'}
            icon={<FileCheck2 size={19} />}
            accent="bg-emerald-100 text-emerald-700"
          />
          <MetricCard
            label="Rejected"
            value={stats.data.rejected.toString()}
            detail="Decision recorded"
            icon={<CircleDollarSign size={19} />}
            accent="bg-rose-100 text-rose-700"
          />
        </div>
      )}
      <EmptyState
        title="Your review queue is ready"
        description="Loan review and decision workflows will be available here as the admin workspace grows."
      />
    </div>
  )
}

export function LoansPlaceholder() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DashboardHeading
        eyebrow="Customer workspace"
        title="My loans"
        description="Your applications and their latest updates."
      />
      <EmptyState
        title="Loan management is coming next"
        description="This area is ready for the application list and loan details experience."
      />
    </div>
  )
}

function DashboardHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <header className="rounded-3xl bg-forest px-6 py-7 text-white sm:px-9 sm:py-9">
      <p className="text-xs font-bold uppercase tracking-[.17em] text-mint">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">{description}</p>
    </header>
  )
}

function MetricCard({
  label,
  value,
  detail,
  icon,
  accent,
}: {
  label: string
  value: string
  detail: string
  icon: ReactNode
  accent: string
}) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">{value}</p>
        </div>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${accent}`}>{icon}</span>
      </div>
      <p className="mt-4 text-xs text-muted">{detail}</p>
    </Card>
  )
}
