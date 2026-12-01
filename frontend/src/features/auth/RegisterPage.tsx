import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas'
import { useAuth } from '@/features/auth/AuthContext'
import { parseAppError } from '@/lib/app-error'
import { ROLE_HOME } from '@/lib/constants'

export function RegisterPage() {
  const { register: createAccount } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      const user = await createAccount(values)
      navigate(ROLE_HOME[user.role], { replace: true })
    } catch (error) {
      const appError = parseAppError(error)
      for (const [field, message] of Object.entries(appError.fieldErrors)) {
        if (field === 'fullName' || field === 'email' || field === 'password') {
          setError(field, { message })
        }
      }
      setFormError(appError.message)
    }
  })

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      description="Set up your customer profile and take the first step with SecureFlow."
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
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jordan Taylor"
          {...register('fullName')}
          error={errors.fullName?.message}
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          {...register('password')}
          error={errors.password?.message}
          hint="Use at least 8 characters."
        />
        <Button type="submit" className="w-full" busy={isSubmitting}>
          Create customer account <ArrowRight size={16} />
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link className="font-semibold text-forest hover:underline" to="/login">
          Sign in
        </Link>
      </p>
      <p className="mt-10 text-center text-xs leading-5 text-slate-400">
        SecureFlow registration creates a customer account. Administrator access is provisioned
        separately.
      </p>
    </AuthLayout>
  )
}
