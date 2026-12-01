import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

interface AuthLayoutProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

export function AuthLayout({ eyebrow, title, description, children }: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-paper px-4 py-8 sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col">
        <Link to="/login" className="inline-flex w-fit items-center gap-2 text-ink">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-white">
            <ShieldCheck size={20} aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">SecureFlow</span>
        </Link>

        <div className="my-auto grid w-full items-center gap-10 py-12 lg:grid-cols-[1fr_420px] lg:gap-20">
          <section className="hidden max-w-xl lg:block">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-accent">
              Loan management, made clear
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-ink">
              Keep your loan journey in view.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted">
              SecureFlow brings applications, status updates, and decisions together in one account.
            </p>
            <div className="mt-8 border-t border-line pt-5 text-sm text-muted">
              <p className="font-medium text-ink">A clear record at every step</p>
              <p className="mt-1">
                Review application details, decision status, and administrator remarks.
              </p>
            </div>
          </section>

          <section className="w-full rounded-xl border border-line bg-white p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-accent">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            <div className="mt-7">{children}</div>
          </section>
        </div>

        <footer className="flex flex-wrap justify-between gap-2 border-t border-line pt-4 text-xs text-muted">
          <span>SecureFlow · Loan management and approval</span>
          <span>© {new Date().getFullYear()} SecureFlow</span>
        </footer>
      </div>
    </main>
  )
}
