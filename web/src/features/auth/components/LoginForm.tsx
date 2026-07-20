import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '@hooks/useAuth'
import Button from '@components/common/Button'
import { useState } from 'react'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
})

type FormData = z.infer<typeof schema>

export default function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  // Honor an explicit ?redirect= (e.g. from an org invite link), else router state, else quizzes.
  const from = searchParams.get('redirect')
    ?? (location.state as { from?: { pathname: string } })?.from?.pathname
    ?? '/quizzes'
  const [serverError, setServerError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    try {
      await login(data.email, data.password)
      navigate(from, { replace: true })
    } catch (err: unknown) {
      const e = err as { detail?: string }
      setServerError(e?.detail ?? 'Login failed')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-slate-200 mb-1">Email</label>
        <input
          type="email"
          autoComplete="email"
          className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          {...register('email')}
        />
        {errors.email && <p className="text-xs text-danger mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-200 mb-1">Password</label>
        <input
          type="password"
          autoComplete="current-password"
          className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          {...register('password')}
        />
        {errors.password && <p className="text-xs text-danger mt-1">{errors.password.message}</p>}
      </div>
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <Button type="submit" fullWidth loading={isSubmitting}>Sign in</Button>
    </form>
  )
}
