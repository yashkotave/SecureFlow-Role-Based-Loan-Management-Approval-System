import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi, type AdminLoanParams } from '@/api/admin'
import { loansApi, type PageParams } from '@/api/loans'
import type { ApplyLoanRequest, DecideLoanRequest } from '@/api/types'

export const loanKeys = {
  all: ['loans'] as const,
  mine: (params: PageParams) => [...loanKeys.all, 'mine', params] as const,
  admin: (params: AdminLoanParams) => [...loanKeys.all, 'admin', params] as const,
  stats: () => [...loanKeys.all, 'stats'] as const,
  detail: (loanId: number) => [...loanKeys.all, 'detail', loanId] as const,
}

export function useMyLoans(params: PageParams = {}) {
  return useQuery({
    queryKey: loanKeys.mine(params),
    queryFn: () => loansApi.getMine(params),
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: loanKeys.all }),
  })
}
