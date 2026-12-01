import { ArrowUpRight, Check, ShieldCheck, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { APP_NAME } from '@/lib/constants'

interface AuthLayoutProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

export function AuthLayout({ eyebrow, title, description, children }: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,.95fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-forest p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute -right-36 -top-32 h-[28rem] w-[28rem] rounded-full border border-white/10" />
        <div className="absolute -right-20 -top-16 h-[24rem] w-[24rem] rounded-full border border-white/10" />
        <div className="absolute -bottom-48 -left-28 h-[34rem] w-[34rem] rounded-full bg-[#224f43]" />

        <a href="/login" className="relative z-10 inline-flex w-fit items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint text-forest">
            <ShieldCheck size={23} />
          </span>
          <span className="text-xl font-bold tracking-tight">{APP_NAME}</span>
        </a>

        <div className="relative z-10 max-w-xl py-12 xl:pl-8">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80">
            <Sparkles size={14} className="text-mint" /> A smarter way to move forward
          </span>
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-.045em] xl:text-6xl">
            Make your next move <span className="text-mint">a confident one.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/65">
            A clearer view of your loan journey, from your first application to the decision.
          </p>
          <div className="mt-10 grid max-w-md grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold tracking-tight">One place</p>
              <p className="mt-1 text-xs text-white/55">for every step</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold tracking-tight">Clear updates</p>
              <p className="mt-1 text-xs text-white/55">from start to decision</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/55">
          <span>Secure by design. Human by nature.</span>
          <span className="inline-flex items-center gap-1">
            Built for progress <ArrowUpRight size={13} />
          </span>
        </div>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-12 xl:px-20">
        <div className="mb-12 flex items-center gap-3 lg:hidden">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-mint">
            <ShieldCheck size={21} />
          </span>
          <span className="text-lg font-bold tracking-tight text-ink">{APP_NAME}</span>
        </div>
        <div className="m-auto w-full max-w-[420px] py-8">
          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.16em] text-forest">
              <Check size={14} strokeWidth={3} /> {eyebrow}
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-ink sm:text-[2.1rem]">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          </div>
          {children}
        </div>
        <p className="mt-auto py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} SecureFlow. Your future, on your terms.
        </p>
      </section>
    </main>
  )
}
