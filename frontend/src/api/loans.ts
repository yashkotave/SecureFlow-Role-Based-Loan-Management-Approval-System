import api from '@/api/client'
import type { ApplyLoanRequest, Loan, LoanPage } from '@/api/types'

export interface PageParams {
  page?: number
  size?: number
}

export const loansApi = {
  async getMine(params: PageParams = {}): Promise<LoanPage> {
    const { data } = await api.get<LoanPage>('/api/customer/loans', { params })
    return data
  },

  async getMineById(loanId: number): Promise<Loan> {
    const { data } = await api.get<Loan>(`/api/customer/loans/${loanId}`)
    return data
  },

  async apply(payload: ApplyLoanRequest): Promise<Loan> {
    const { data } = await api.post<Loan>('/api/customer/loans', payload)
    return data
  },
}
