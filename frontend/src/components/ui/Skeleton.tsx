interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse rounded bg-slate-200 ${className}`} />
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-label="Loading applications" className="space-y-2" role="status">
      {Array.from({ length: rows }, (_, index) => (
        <div
          className="flex items-center gap-4 rounded-lg border border-line bg-white px-4 py-4"
          key={index}
        >
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
      <span className="sr-only">Loading applications</span>
    </div>
  )
}
