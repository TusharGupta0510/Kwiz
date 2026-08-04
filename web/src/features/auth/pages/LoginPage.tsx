import { Link } from 'react-router-dom'
import LoginForm from '../components/LoginForm'
import Logo from '@components/common/Logo'

export default function LoginPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-[color:var(--color-canvas)]">
      {/* atmospheric depth */}
      <div className="absolute -top-24 -right-24 w-[32rem] h-[32rem] rounded-full bg-brand-600/25 blur-[120px]" />
      <div className="absolute -bottom-32 -left-24 w-[30rem] h-[30rem] rounded-full bg-brand-800/30 blur-[120px]" />
      <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-accent-amber/10 blur-[100px]" />

      <div className="relative w-full max-w-md" style={{ animation: 'var(--animate-fade-up)' }}>
        {/* Prominent brand */}
        <div className="flex flex-col items-center text-center mb-8">
          <Logo size="xl" className="flex-col gap-3" />
          <p className="text-slate-400 mt-4">Live quizzes, <span className="accent-text font-semibold">reimagined</span>.</p>
        </div>

        {/* Card */}
        <div className="card p-8 bg-[color:var(--color-surface-2)]">
          <h2 className="text-lg font-bold font-display text-slate-100 mb-1">Welcome back</h2>
          <p className="text-sm text-slate-400 mb-5">Sign in to your account</p>
          <LoginForm />
          <p className="text-center text-sm text-slate-400 mt-5">
            No account?{' '}
            <Link to="/register" className="text-brand-400 font-semibold hover:text-brand-300 hover:underline">
              Register
            </Link>
          </p>
          <div className="mt-5 pt-4 border-t border-[color:var(--color-hairline)] text-center">
            <Link to="/join" className="text-sm accent-text font-semibold hover:underline">
              Join a quiz without an account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
