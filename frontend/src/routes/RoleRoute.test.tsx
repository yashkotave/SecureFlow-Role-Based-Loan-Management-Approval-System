// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { RoleRoute } from '@/routes/RoleRoute'
import { ForbiddenPage } from '@/routes/StatusPages'

const { user } = vi.hoisted(() => ({
  user: { role: 'CUSTOMER' as 'CUSTOMER' | 'ADMIN' },
}))

vi.mock('@/features/auth/AuthContext', () => ({
  useAuth: () => ({ user }),
}))

afterEach(() => {
  cleanup()
})

function renderAdminRoute() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<RoleRoute role="ADMIN" />}>
          <Route path="/admin" element={<p>Admin applications</p>} />
        </Route>
        <Route path="/403" element={<ForbiddenPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RoleRoute', () => {
  it('redirects customers away from admin routes', () => {
    user.role = 'CUSTOMER'
    renderAdminRoute()
    expect(screen.getByText('This area is restricted')).toBeTruthy()
  })

  it('renders the protected content for an admin', () => {
    user.role = 'ADMIN'
    renderAdminRoute()
    expect(screen.getByText('Admin applications')).toBeTruthy()
  })
})
