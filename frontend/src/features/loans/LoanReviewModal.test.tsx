// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Loan, LoanPage, LoanStats } from '@/api/types'
import { ToastProvider } from '@/components/ui/Toast'
import { LoanReviewModal } from '@/features/loans/LoanReviewModal'
import { adminApi } from '@/api/admin'
import { loanKeys } from '@/features/loans/hooks'

const loan: Loan = {
  id: 21,
  amount: 125_000,
  purpose: 'Equipment purchase',
  status: 'PENDING',
  remarks: null,
  appliedAt: '2026-11-30T10:00:00',
  updatedAt: '2026-11-30T10:00:00',
  applicantName: 'Asha Rao',
  applicantEmail: 'asha@example.com',
}

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const page: LoanPage = {
    content: [loan],
    page: 0,
    size: 10,
    totalElements: 1,
    totalPages: 1,
  }
  const stats: LoanStats = {
    total: 1,
    pending: 1,
    approved: 0,
    rejected: 0,
    totalApprovedAmount: 0,
  }
  queryClient.setQueryData([...loanKeys.all, 'admin', { page: 0, size: 10 }], page)
  queryClient.setQueryData(loanKeys.stats(), stats)

  const view = render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <LoanReviewModal loan={loan} onClose={vi.fn()} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return { ...view, queryClient }
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('loan decision flow', () => {
  it('requires rejection remarks and confirms before submitting', async () => {
    const decide = vi.spyOn(adminApi, 'decide').mockResolvedValue({
      ...loan,
      status: 'REJECTED',
      remarks: 'Incomplete income documents',
    })
    const user = userEvent.setup()
    setup()

    await user.click(screen.getByRole('button', { name: /reject application/i }))
    expect(
      await screen.findByText('Remarks are required when rejecting an application.'),
    ).toBeTruthy()
    expect(decide).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText(/remarks/i), 'Incomplete income documents')
    await user.click(screen.getByRole('button', { name: /reject application/i }))
    expect(await screen.findByText(/confirm that you want to reject/i)).toBeTruthy()
    expect(decide).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /confirm rejected/i }))
    await waitFor(() => {
      expect(decide).toHaveBeenCalledWith(21, {
        status: 'REJECTED',
        remarks: 'Incomplete income documents',
      })
    })
  })

  it('optimistically updates the queue and restores it when the decision fails', async () => {
    let rejectDecision: ((reason: Error) => void) | undefined
    vi.spyOn(adminApi, 'decide').mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectDecision = reject
        }),
    )
    const user = userEvent.setup()
    const { queryClient } = setup()

    await user.click(screen.getByRole('button', { name: /approve application/i }))
    await user.click(screen.getByRole('button', { name: /confirm approved/i }))

    await waitFor(() => {
      const current = queryClient.getQueryData<LoanPage>([
        ...loanKeys.all,
        'admin',
        { page: 0, size: 10 },
      ])
      expect(current?.content[0]?.status).toBe('APPROVED')
      expect(queryClient.getQueryData<LoanStats>(loanKeys.stats())?.totalApprovedAmount).toBe(
        loan.amount,
      )
    })

    rejectDecision?.(new Error('Decision failed'))
    await waitFor(() => {
      const current = queryClient.getQueryData<LoanPage>([
        ...loanKeys.all,
        'admin',
        { page: 0, size: 10 },
      ])
      const stats = queryClient.getQueryData<LoanStats>(loanKeys.stats())
      expect(current?.content[0]?.status).toBe('PENDING')
      expect(stats?.pending).toBe(1)
      expect(stats?.approved).toBe(0)
    })
    expect(await screen.findByText('Decision failed')).toBeTruthy()
  })
})
