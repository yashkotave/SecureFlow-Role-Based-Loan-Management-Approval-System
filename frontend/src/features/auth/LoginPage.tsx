import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas'
import { useAuth } from '@/features/auth/AuthContext'
import { parseAppError } from '@/lib/app-error'
import { ROLE_HOME } from '@/lib/constants'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      const user = await login(values)
      navigate(ROLE_HOME[user.role], { replace: true })
    } catch (error) {
      const appError = parseAppError(error)
      for (const [field, message] of Object.entries(appError.fieldErrors)) {
        if (field === 'email' || field === 'password') setError(field, { message })
      }
      setFormError(appError.message)
    }
  })

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to SecureFlow"
      description="Pick up right where you left off. Your loan journey is waiting."
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {formError}
          </div>
        )}
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register('email')}
          error={errors.email?.message}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          {...register('password')}
          error={errors.password?.message}
        />
        <Button type="submit" className="w-full" busy={isSubmitting}>
          Sign in <ArrowRight size={16} />
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-muted">
        New to SecureFlow?{' '}
        <Link className="font-semibold text-forest hover:underline" to="/register">
          Create an account
        </Link>
      </p>
      <p className="mt-10 text-center text-xs leading-5 text-slate-400">
        By continuing, you agree to SecureFlow’s terms and privacy policy.
      </p>
    </AuthLayout>
  )
}
