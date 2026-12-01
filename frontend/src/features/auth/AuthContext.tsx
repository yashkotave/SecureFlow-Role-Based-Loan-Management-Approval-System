import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api/auth'
import type { LoginRequest, RegisterRequest, Role, User } from '@/api/types'
import { clearToken, getToken, setToken } from '@/lib/token-store'
import { parseAppError } from '@/lib/app-error'
import { useToast } from '@/components/ui/Toast'

interface AuthContextValue {
  user: User | null
  role: Role | null
  isLoading: boolean
  login: (payload: LoginRequest) => Promise<User>
  register: (payload: RegisterRequest) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
    queryClient.clear()
    navigate('/login', { replace: true })
  }, [navigate, queryClient])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearToken()
      setUser(null)
      queryClient.clear()
    }
    window.addEventListener('secureflow:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('secureflow:unauthorized', handleUnauthorized)
  }, [queryClient])

  useEffect(() => {
    let active = true
    const restore = async () => {
      if (!getToken()) {
        if (active) setIsLoading(false)
        return
      }

      try {
        const currentUser = await authApi.me()
        if (active) setUser(currentUser)
      } catch (error) {
        clearToken()
        if (active) setUser(null)
        const appError = parseAppError(error)
        if (appError.status !== 401) showToast(appError.message, 'error')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void restore()
    return () => {
      active = false
    }
  }, [showToast])

  const login = useCallback(async (payload: LoginRequest) => {
    const response = await authApi.login(payload)
    setToken(response.token)
    const authenticatedUser: User = {
      fullName: response.fullName,
      email: response.email,
      role: response.role,
    }
    setUser(authenticatedUser)
    return authenticatedUser
  }, [])

  const register = useCallback(async (payload: RegisterRequest) => {
    const response = await authApi.register(payload)
    setToken(response.token)
    const authenticatedUser: User = {
      fullName: response.fullName,
      email: response.email,
      role: response.role,
    }
    setUser(authenticatedUser)
    return authenticatedUser
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, role: user?.role ?? null, isLoading, login, register, logout }),
    [user, isLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
