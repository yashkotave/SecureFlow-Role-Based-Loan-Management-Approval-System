import api from '@/api/client'
import type { DecideLoanRequest, Loan, LoanPage, LoanStats, LoanStatus } from '@/api/types'
import type { PageParams } from '@/api/loans'

export interface AdminLoanParams extends PageParams {
  status?: LoanStatus
}

export const adminApi = {
  async getLoans(params: AdminLoanParams = {}): Promise<LoanPage> {
    const { data } = await api.get<LoanPage>('/api/admin/loans', { params })
    return data
  },

  async getStats(): Promise<LoanStats> {
    const { data } = await api.get<LoanStats>('/api/admin/loans/stats')
    return data
  },

  async decide(loanId: number, payload: DecideLoanRequest): Promise<Loan> {
    const { data } = await api.put<Loan>(`/api/admin/loans/${loanId}/decision`, payload)
    return data
  },
}
