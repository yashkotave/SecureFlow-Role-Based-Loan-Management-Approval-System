export type Role = 'ADMIN' | 'CUSTOMER'
export type LoanStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface User {
  fullName: string
  email: string
  role: Role
}

export interface AuthResponse extends User {
  token: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  fullName: string
}

export interface Loan {
  id: number
  amount: number
  purpose: string
  status: LoanStatus
  remarks: string | null
  appliedAt: string
  updatedAt: string
  applicantName: string
  applicantEmail: string
}

export interface LoanPage {
  content: Loan[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface ApplyLoanRequest {
  amount: number
  purpose: string
}

export interface DecideLoanRequest {
  status: Exclude<LoanStatus, 'PENDING'>
  remarks?: string
}

export interface LoanStats {
  total: number
  pending: number
  approved: number
  rejected: number
  totalApprovedAmount: number
}

export interface ApiErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  fieldErrors?: Record<string, string>
}
