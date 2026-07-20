import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@hooks/useAuth'
import Button from '@components/common/Button'
import { useState } from 'react'

const schema = z.object({
  displayName: z.string().min(2, 'At least 2 characters').max(100),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'At least 8 characters').max(72),
})

type FormData = z.infer<typeof schema>

export default function RegisterForm() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    try {
      await registerUser(data.email, data.password, data.displayName)
      navigate('/quizzes', { replace: true })
    } catch (err: unknown) {
      const e = err as { detail?: string }
      setServerError(e?.detail ?? 'Registration failed')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {(['displayName', 'email', 'password'] as const).map((field) => (
        <div key={field}>
          <label className="block text-sm font-medium text-slate-200 mb-1 capitalize">
            {field === 'displayName' ? 'Display Name' : field}
          </label>
          <input
            type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
            className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            {...register(field)}
          />
          {errors[field] && <p className="text-xs text-danger mt-1">{errors[field]?.message}</p>}
        </div>
      ))}
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <Button type="submit" fullWidth loading={isSubmitting}>Create account</Button>
    </form>
  )
}
