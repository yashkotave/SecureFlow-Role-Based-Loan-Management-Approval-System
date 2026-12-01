import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi, type AdminLoanParams } from '@/api/admin'
import { loansApi } from '@/api/loans'
import type { ApplyLoanRequest, DecideLoanRequest, LoanPage, LoanStats } from '@/api/types'

export const loanKeys = {
  all: ['loans'] as const,
  mineAll: () => [...loanKeys.all, 'mine-all'] as const,
  admin: (params: AdminLoanParams) => [...loanKeys.all, 'admin', params] as const,
  stats: () => [...loanKeys.all, 'stats'] as const,
  detail: (loanId: number) => [...loanKeys.all, 'detail', loanId] as const,
}

export function useAllMyLoans() {
  return useQuery({
    queryKey: loanKeys.mineAll(),
    queryFn: loansApi.getAllMine,
  })
}

export function useMyLoan(loanId: number) {
  return useQuery({
    queryKey: loanKeys.detail(loanId),
    queryFn: () => loansApi.getMineById(loanId),
    enabled: Number.isSafeInteger(loanId) && loanId > 0,
  })
}

export function useApplyLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ApplyLoanRequest) => loansApi.apply(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: loanKeys.all }),
  })
}

export function useAdminLoans(params: AdminLoanParams = {}) {
  return useQuery({
    queryKey: loanKeys.admin(params),
    queryFn: () => adminApi.getLoans(params),
  })
}

export function useAdminStats() {
  return useQuery({
    queryKey: loanKeys.stats(),
    queryFn: adminApi.getStats,
  })
}

export function useDecideLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ loanId, payload }: { loanId: number; payload: DecideLoanRequest }) =>
      adminApi.decide(loanId, payload),
    onMutate: async ({ loanId, payload }) => {
      await queryClient.cancelQueries({ queryKey: loanKeys.all })

      const previousPages = queryClient.getQueriesData<LoanPage>({
        queryKey: [...loanKeys.all, 'admin'],
      })
      const previousStats = queryClient.getQueryData<LoanStats>(loanKeys.stats())
      const targetLoan = previousPages
        .flatMap(([, page]) => page?.content ?? [])
        .find((loan) => loan.id === loanId)

      queryClient.setQueriesData<LoanPage>({ queryKey: [...loanKeys.all, 'admin'] }, (current) =>
        current
          ? {
              ...current,
              content: current.content.map((loan) =>
                loan.id === loanId
                  ? {
                      ...loan,
                      status: payload.status,
                      remarks: payload.remarks ?? null,
                    }
                  : loan,
              ),
            }
          : current,
      )

      if (previousStats) {
        queryClient.setQueryData<LoanStats>(loanKeys.stats(), {
          ...previousStats,
          pending: Math.max(0, previousStats.pending - 1),
          approved: previousStats.approved + (payload.status === 'APPROVED' ? 1 : 0),
          rejected: previousStats.rejected + (payload.status === 'REJECTED' ? 1 : 0),
          totalApprovedAmount:
            previousStats.totalApprovedAmount +
            (payload.status === 'APPROVED' ? (targetLoan?.amount ?? 0) : 0),
        })
      }

      return { previousPages, previousStats }
    },
    onError: (_error, _variables, context) => {
      context?.previousPages.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
      if (context?.previousStats) {
        queryClient.setQueryData(loanKeys.stats(), context.previousStats)
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: loanKeys.all }),
  })
}
