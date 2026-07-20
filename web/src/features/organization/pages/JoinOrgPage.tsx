import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { orgApi } from '../orgApi'
import { useAuthStore } from '@app/store'
import Spinner from '@components/common/Spinner'
import Button from '@components/common/Button'
import Logo from '@components/common/Logo'

/**
 * Landing page for an org invite link (/join-org?code=XXXX). If the user is signed
 * in, auto-joins and redirects to Organizations. Otherwise sends them to login,
 * preserving the code so they land back here after authenticating.
 */
export default function JoinOrgPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const code = params.get('code') ?? ''
  const [error, setError] = useState<string | null>(null)
  const [orgName, setOrgName] = useState<string | null>(null)
  const attempted = useRef(false)

  useEffect(() => {
    if (!code) { setError('This invite link is missing a code.'); return }
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/join-org?code=${code}`)}`, { replace: true })
      return
    }
    if (attempted.current) return
    attempted.current = true
    orgApi.joinByCode(code)
      .then((r) => setOrgName(r.data.data.name))
      .catch(() => setError('This invite code is invalid or has been disabled.'))
  }, [code, isAuthenticated, navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-600 to-brand-500 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[color:var(--color-surface)] rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-5"><Logo size="lg" className="flex-col gap-3" /></div>
        {error ? (
          <>
            <p className="text-danger mb-4">{error}</p>
            <Button onClick={() => navigate('/organizations')}>Go to Organizations</Button>
          </>
        ) : orgName ? (
          <>
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-slate-200 mb-1">You've joined</p>
            <p className="font-bold text-slate-100 mb-4">{orgName}</p>
            <Button onClick={() => navigate('/organizations')}>Open Organizations</Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4">
            <Spinner />
            <p className="text-slate-400 text-sm">Joining organization…</p>
          </div>
        )}
      </div>
    </div>
  )
}
