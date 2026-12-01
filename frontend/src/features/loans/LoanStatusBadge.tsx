import { Badge } from '@/components/ui/Badge'
import type { LoanStatus } from '@/api/types'

const toneByStatus = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
} as const

const labelByStatus: Record<LoanStatus, string> = {
  PENDING: 'Pending review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  return <Badge tone={toneByStatus[status]}>{labelByStatus[status]}</Badge>
}
