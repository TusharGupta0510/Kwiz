import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import { useGameStore } from '../gameSlice'
import { useAuthStore } from '@app/store'
import Button from '@components/common/Button'
import Logo from '@components/common/Logo'
import Avatar from '@components/common/Avatar'
import { useState } from 'react'
import type { ApiResponse } from '@apptypes/api.types'
import { emailSchema } from '@utils/validators'

interface JoinGameResponse {
  sessionId: string
  pin: string
  playerId: string
  nickname: string
  playerCount: number
}

// Email is required for guests only; logged-in users' account email is used
// instead and the field isn't shown to them (see GameRestController.join,
// which resolves email server-side per-flow too).
const buildSchema = (requireEmail: boolean) => z.object({
  pin: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits'),
  nickname: z.string().min(2, 'At least 2 characters').max(30),
  email: requireEmail
    ? emailSchema
    : z.union([emailSchema, z.literal('')]).optional(),
})
type FormData = z.infer<ReturnType<typeof buildSchema>>

export default function JoinPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setSession, setPlayer } = useGameStore()
  const [serverError, setServerError] = useState<string | null>(null)

  // Differentiate the experience for authenticated users vs anonymous guests.
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const displayName = useAuthStore((s) => s.displayName)
  const avatarUrl = useAuthStore((s) => s.avatarUrl)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(buildSchema(!isAuthenticated)),
    defaultValues: {
      pin: searchParams.get('pin') ?? '',
      // Logged-in users get their name pre-filled; guests type their own.
      nickname: isAuthenticated ? (displayName ?? '') : '',
      email: '',
    },
  })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    try {
      const res = await apiClient.post<ApiResponse<JoinGameResponse>>(
        ENDPOINTS.game.join, { pin: data.pin, nickname: data.nickname, email: data.email }
      )
      const { sessionId, pin, playerId, nickname } = res.data.data
      setSession(sessionId, pin)
      setPlayer(playerId, nickname)
      navigate(`/game/${sessionId}/lobby`)
    } catch (err: unknown) {
      const e = err as { detail?: string }
      setServerError(e?.detail ?? 'Could not join quiz. Check the PIN and try again.')
    }
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-brand-700 via-brand-600 to-accent-cyan flex items-center justify-center p-4 overflow-hidden">
      {/* floating decorative blobs */}
      <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-accent-amber/30 blur-3xl" style={{ animation: 'var(--animate-float)' }} />
      <div className="absolute bottom-10 right-10 w-52 h-52 rounded-full bg-accent-cyan/30 blur-3xl" style={{ animation: 'var(--animate-float)', animationDelay: '2s' }} />

      <div className="relative w-full max-w-sm bg-[color:var(--color-surface-2)] border border-[color:var(--color-hairline)] rounded-3xl shadow-[var(--shadow-lift)] p-8" style={{ animation: 'var(--animate-pop)' }}>
        <div className="flex flex-col items-center text-center mb-8">
          <Logo size="lg" className="flex-col gap-3" />
          <p className="text-slate-400 mt-4">Enter your quiz PIN to join</p>
        </div>

        {/* Authenticated users see their signed-in state; guests do not. */}
        {isAuthenticated && (
          <div className="mb-6 flex items-center gap-2.5 bg-brand-500/10 border border-brand-500/30 rounded-xl px-3 py-2">
            <Avatar src={avatarUrl} name={displayName} size="sm" ring />
            <div className="min-w-0">
              <p className="text-xs text-slate-400 leading-tight">Signed in as</p>
              <p className="text-sm font-semibold text-slate-100 truncate">{displayName}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Quiz PIN"
              className="w-full border-2 border-slate-700 rounded-xl px-4 py-4 text-3xl font-black text-center tracking-widest focus:outline-none focus:border-brand-500 transition-colors"
              {...register('pin')}
            />
            {errors.pin && <p className="text-xs text-danger mt-1 text-center">{errors.pin.message}</p>}
          </div>

          <div>
            <input
              type="text"
              placeholder="Your nickname"
              maxLength={30}
              className="w-full border-2 border-slate-700 rounded-xl px-4 py-3 text-lg text-center font-semibold focus:outline-none focus:border-brand-500 transition-colors"
              {...register('nickname')}
            />
            {errors.nickname && <p className="text-xs text-danger mt-1 text-center">{errors.nickname.message}</p>}
            {isAuthenticated && (
              <p className="text-xs text-slate-500 mt-1 text-center">Using your account name — edit it if you like</p>
            )}
          </div>

          {/* Guests must supply an email; logged-in users' account email is used instead. */}
          {!isAuthenticated && (
            <div>
              <input
                type="email"
                placeholder="Email address"
                className="w-full border-2 border-slate-700 rounded-xl px-4 py-3 text-lg text-center font-semibold focus:outline-none focus:border-brand-500 transition-colors"
                {...register('email')}
              />
              {errors.email && <p className="text-xs text-danger mt-1 text-center">{errors.email.message}</p>}
            </div>
          )}

          {serverError && (
            <p className="text-sm text-danger text-center bg-danger/10 rounded-lg px-3 py-2">{serverError}</p>
          )}

          <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
            Join Quiz
          </Button>
        </form>

        {/* Authenticated users can navigate back into the app; guests stay focused on joining. */}
        {isAuthenticated && (
          <div className="mt-6 pt-5 border-t border-slate-800 flex items-center justify-center text-sm">
            <button
              onClick={() => navigate('/')}
              className="font-medium text-brand-400 hover:text-brand-300 hover:underline"
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
