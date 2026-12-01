import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Loan, LoanStatus } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { formatCurrency, formatDateTime } from '@/lib/formatters'
import { LoanStatusBadge } from '@/features/loans/LoanStatusBadge'
import { useDecideLoan } from '@/features/loans/hooks'
import { useToast } from '@/components/ui/Toast'
import { parseAppError } from '@/lib/app-error'

const rejectionSchema = z.object({
  remarks: z.string().trim().min(1, 'Remarks are required when rejecting an application.').max(500),
})

type RejectionValues = z.infer<typeof rejectionSchema>

interface LoanReviewModalProps {
  loan: Loan | null
  onClose: () => void
}

export function LoanReviewModal({ loan, onClose }: LoanReviewModalProps) {
  const [confirmStatus, setConfirmStatus] = useState<Exclude<LoanStatus, 'PENDING'> | null>(null)
  const [formError, setFormError] = useState('')
  const mutation = useDecideLoan()
  const { showToast } = useToast()
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<RejectionValues>({ resolver: zodResolver(rejectionSchema) })

  if (!loan) return null
  const isPending = loan.status === 'PENDING'

  const submitDecision = async (status: Exclude<LoanStatus, 'PENDING'>, remarks?: string) => {
    setFormError('')
    try {
      await mutation.mutateAsync({ loanId: loan.id, payload: { status, remarks } })
      showToast(`Application #${loan.id} ${status.toLowerCase()}.`, 'success')
      onClose()
    } catch (error) {
      const appError = parseAppError(error)
      if (appError.fieldErrors.remarks)
        setError('remarks', { message: appError.fieldErrors.remarks })
      setFormError(appError.message)
    }
  }

  const reject = handleSubmit(async ({ remarks }) => {
    if (remarks.trim()) setConfirmStatus('REJECTED')
  })

  const approve = () => setConfirmStatus('APPROVED')

  const confirmDecision = () => {
    if (!confirmStatus) return
    void submitDecision(
      confirmStatus,
      confirmStatus === 'REJECTED' ? getValues('remarks').trim() : undefined,
    )
  }

  return (
    <Modal open={Boolean(loan)} title={`Application #${loan.id}`} onClose={onClose}>
      <div className="max-h-[75vh] space-y-5 overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Applicant</p>
            <h3 className="mt-1 text-lg font-semibold text-ink">{loan.applicantName}</h3>
            <p className="text-sm text-muted">{loan.applicantEmail}</p>
          </div>
          <LoanStatusBadge status={loan.status} />
        </div>

        <dl className="grid grid-cols-2 gap-4">
          <DetailItem label="Requested amount" value={formatCurrency(loan.amount)} />
          <DetailItem label="Applied" value={formatDateTime(loan.appliedAt)} />
          <div className="col-span-2">
            <DetailItem label="Purpose" value={loan.purpose} />
          </div>
          {loan.remarks && (
            <div className="col-span-2">
              <DetailItem label="Previous remarks" value={loan.remarks} />
            </div>
          )}
        </dl>

        {formError && (
          <p
            aria-live="polite"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
          >
            {formError}
          </p>
        )}

        {isPending && confirmStatus ? (
          <div aria-live="polite" className="space-y-4 border-t border-line pt-4">
            <p className="text-sm text-ink">
              Confirm that you want to {confirmStatus.toLowerCase()} this application.
              {confirmStatus === 'REJECTED' && (
                <span className="mt-1 block text-muted">
                  The decision and remarks will be recorded for the applicant.
                </span>
              )}
            </p>
            <div className="flex justify-end gap-2">
              <Button
                disabled={mutation.isPending}
                onClick={() => setConfirmStatus(null)}
                type="button"
                variant="secondary"
              >
                Back
              </Button>
              <Button busy={mutation.isPending} onClick={confirmDecision} type="button">
                Confirm {confirmStatus.toLowerCase()}
              </Button>
            </div>
          </div>
        ) : isPending ? (
          <div className="space-y-4 border-t border-line pt-4">
            <Textarea
              label="Remarks (required when rejecting)"
              placeholder="Record the reason for this decision"
              maxLength={500}
              {...register('remarks')}
              error={errors.remarks?.message}
            />
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                disabled={mutation.isPending}
                onClick={() => void reject()}
                type="button"
                variant="secondary"
              >
                <X size={15} /> Reject application
              </Button>
              <Button disabled={mutation.isPending} onClick={() => void approve()} type="button">
                <Check size={15} /> Approve application
              </Button>
            </div>
          </div>
        ) : (
          <p className="border-t border-line pt-4 text-sm text-muted">
            This application has been decided. Further decisions are disabled.
          </p>
        )}
      </div>
    </Modal>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-ink">{value}</dd>
    </div>
  )
}
