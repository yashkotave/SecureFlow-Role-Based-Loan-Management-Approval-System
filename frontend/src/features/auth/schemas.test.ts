import { describe, expect, it } from 'vitest'
import { AxiosError, AxiosHeaders } from 'axios'
import { parseAppError } from '@/lib/app-error'
import type { ApiErrorResponse } from '@/api/types'
import { loginSchema, registerSchema } from '@/features/auth/schemas'

describe('auth form schemas', () => {
  it('requires a valid email and an eight-character registration password', () => {
    expect(
      registerSchema.safeParse({
        fullName: 'Jordan Taylor',
        email: 'jordan@example.com',
        password: 'secure123',
      }).success,
    ).toBe(true)
    expect(
      registerSchema.safeParse({
        fullName: 'Jordan Taylor',
        email: 'jordan@example.com',
        password: 'short',
      }).success,
    ).toBe(false)
  })

  it('requires a valid email and a non-empty login password', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'pass' }).success).toBe(false)
    expect(loginSchema.safeParse({ email: 'jordan@example.com', password: 'pass' }).success).toBe(
      true,
    )
  })
})

describe('backend validation errors', () => {
  it('preserves the API message and fieldErrors map', () => {
    const body: ApiErrorResponse = {
      timestamp: '2026-12-01T10:00:00',
      status: 400,
      error: 'Bad Request',
      message: 'Validation failed',
      path: '/api/auth/register',
      fieldErrors: { password: 'Password must be at least 8 characters' },
    }
    const response = {
      data: body,
      status: 400,
      statusText: 'Bad Request',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
    }
    const error = new AxiosError<ApiErrorResponse>(
      'Request failed',
      'ERR_BAD_REQUEST',
      { headers: new AxiosHeaders() },
      undefined,
      response,
    )
    const parsed = parseAppError(error)

    expect(parsed.message).toBe('Validation failed')
    expect(parsed.status).toBe(400)
    expect(parsed.fieldErrors.password).toBe('Password must be at least 8 characters')
  })
})
