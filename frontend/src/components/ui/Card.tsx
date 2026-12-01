import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  padded?: boolean
}

export function Card({ children, padded = true, className = '', ...props }: CardProps) {
  return (
    <section
      className={`rounded-2xl border border-line bg-white ${padded ? 'p-5 sm:p-6' : ''} ${className}`}
      {...props}
    >
      {children}
    </section>
  )
}
