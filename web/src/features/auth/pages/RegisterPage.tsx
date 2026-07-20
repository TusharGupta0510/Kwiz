import { Link } from 'react-router-dom'
import RegisterForm from '../components/RegisterForm'
import Logo from '@components/common/Logo'

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-[color:var(--color-canvas)]">
      <div className="absolute -top-24 -right-24 w-[32rem] h-[32rem] rounded-full bg-brand-600/25 blur-[120px]" />
      <div className="absolute -bottom-32 -left-24 w-[30rem] h-[30rem] rounded-full bg-brand-800/30 blur-[120px]" />

      <div className="relative w-full max-w-md" style={{ animation: 'var(--animate-fade-up)' }}>
        <div className="flex flex-col items-center text-center mb-8">
          <Logo size="xl" className="flex-col gap-3" />
          <p className="text-slate-400 mt-4">Create your account</p>
        </div>

        <div className="card p-8 bg-[color:var(--color-surface-2)]">
          <RegisterForm />
          <p className="text-center text-sm text-slate-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 font-semibold hover:text-brand-300 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
