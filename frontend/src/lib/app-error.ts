import axios from 'axios'
import type { ApiErrorResponse } from '@/api/types'

export class AppError extends Error {
  readonly status: number | null
  readonly fieldErrors: Record<string, string>

  constructor(message: string, status: number | null, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'AppError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export function parseAppError(error: unknown): AppError {
  if (error instanceof AppError) return error

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const body = error.response?.data
    return new AppError(
      body?.message ?? error.message ?? 'The request could not be completed.',
      error.response?.status ?? null,
      body?.fieldErrors ?? {},
    )
  }

  if (error instanceof Error) return new AppError(error.message, null)
  return new AppError('An unexpected error occurred.', null)
}
