import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function ForbiddenPage() {
  return (
    <StatusPage
      code="403"
      title="This area is restricted"
      description="Your account doesn’t have permission to view this workspace."
    />
  )
}

export function NotFoundPage() {
  return (
    <StatusPage
      code="404"
      title="We can’t find that page"
      description="The link may be outdated, or the page may have moved."
    />
  )
}

function StatusPage({
  code,
  title,
  description,
}: {
  code: string
  title: string
  description: string
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-5 py-12">
      <section className="max-w-md text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-accent-soft text-accent">
          <ShieldAlert size={25} />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-accent">
          {code} · SecureFlow
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted">{description}</p>
        <Link to="/login" className="mt-7 inline-block">
          <Button variant="secondary">
            <ArrowLeft size={15} /> Return to sign in
          </Button>
        </Link>
      </section>
    </main>
  )
}
