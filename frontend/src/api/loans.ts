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

  async getAllMine(): Promise<Loan[]> {
    const firstPage = await this.getMine({ page: 0, size: 100 })
    if (firstPage.totalPages <= 1) return firstPage.content
    const remaining = await Promise.all(
      Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
        this.getMine({ page: index + 1, size: firstPage.size }),
      ),
    )
    return [...firstPage.content, ...remaining.flatMap((page) => page.content)]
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
