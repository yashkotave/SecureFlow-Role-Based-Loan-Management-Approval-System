// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { LoginPage } from '@/features/auth/LoginPage'

const { login } = vi.hoisted(() => ({
  login: vi.fn(),
}))

vi.mock('@/features/auth/AuthContext', () => ({
  useAuth: () => ({ login }),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('login form', () => {
  it('validates credentials before calling the auth API', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('Enter a valid email address.')).toBeTruthy()
    expect(screen.getByText('Enter your password.')).toBeTruthy()
    expect(login).not.toHaveBeenCalled()
  })

  it('submits the valid credentials', async () => {
    login.mockResolvedValue({ fullName: 'Asha Rao', email: 'asha@example.com', role: 'CUSTOMER' })
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Email address'), 'asha@example.com')
    await user.type(screen.getByLabelText('Password'), 'secure-password')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(login).toHaveBeenCalledWith({
      email: 'asha@example.com',
      password: 'secure-password',
    })
  })
})
