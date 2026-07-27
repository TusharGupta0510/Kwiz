import { useRef, useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { userApi } from '../userApi'
import { quizApi } from '@features/quiz/quizApi'
import { useAuthStore } from '@app/store'
import PageWrapper from '@components/layout/PageWrapper'
import Button from '@components/common/Button'
import Spinner from '@components/common/Spinner'
import Icon from '@components/common/Icon'
import Avatar, { PRESET_AVATARS } from '@components/common/Avatar'
import clsx from 'clsx'

export default function ProfilePage() {
  const setDisplayName = useAuthStore((s) => s.setDisplayName)
  const setAvatarUrl = useAuthStore((s) => s.setAvatarUrl)

  const { data: profile, isLoading, refetch } = useQuery({
    queryKey: ['me'],
    queryFn: () => userApi.me().then((r) => r.data.data),
  })

  // ── avatar ──
  const fileRef = useRef<HTMLInputElement>(null)
  const [avatarErr, setAvatarErr] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const avatarMutation = useMutation({
    mutationFn: (url: string) => userApi.updateAvatar(url),
    onSuccess: (r) => {
      setAvatarUrl(r.data.data.avatarUrl ?? null)
      setAvatarErr(null)
      refetch()
    },
    onError: () => setAvatarErr('Could not update avatar.'),
  })

  const uploadCustom = async (file: File) => {
    setAvatarErr(null)
    if (!file.type.startsWith('image/')) { setAvatarErr('Please choose an image file.'); return }
    if (file.size > 5 * 1024 * 1024) { setAvatarErr('Image must be under 5 MB.'); return }
    setUploading(true)
    try {
      const res = await quizApi.uploadMedia(file)
      avatarMutation.mutate(res.data.data.url)
    } catch {
      setAvatarErr('Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  // ── display name ──
  const [name, setName] = useState('')
  const [nameMsg, setNameMsg] = useState<string | null>(null)
  const nameInit = profile?.displayName ?? ''
  const currentName = name || nameInit

  const nameMutation = useMutation({
    mutationFn: (v: string) => userApi.updateDisplayName(v),
    onSuccess: (r) => {
      const updated = r.data.data.displayName
      setDisplayName(updated)
      setNameMsg('Saved ✓')
      refetch()
      setTimeout(() => setNameMsg(null), 2000)
    },
  })

  // ── password ──
  const [curPw, setCurPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwErr, setPwErr] = useState<string | null>(null)
  const [pwMsg, setPwMsg] = useState<string | null>(null)

  const pwMutation = useMutation({
    mutationFn: () => userApi.changePassword(curPw, newPw),
    onSuccess: () => {
      setPwMsg('Password changed ✓')
      setCurPw(''); setNewPw(''); setConfirmPw(''); setPwErr(null)
      setTimeout(() => setPwMsg(null), 2500)
    },
    onError: (e: unknown) => {
      const d = e as { detail?: string }
      setPwErr(d?.detail ?? 'Could not change password.')
    },
  })

  const submitPassword = () => {
    setPwErr(null); setPwMsg(null)
    if (newPw.length < 8) return setPwErr('New password must be at least 8 characters.')
    if (newPw !== confirmPw) return setPwErr('New passwords do not match.')
    pwMutation.mutate()
  }

  if (isLoading) return <Spinner fullScreen />
  if (!profile) return null

  const field = 'w-full rounded-xl border border-[color:var(--color-hairline)] px-3 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-colors'

  return (
    <PageWrapper title="Profile" subtitle="Manage your account">
      <div className="max-w-2xl flex flex-col gap-5">
        {/* Identity header */}
        <div className="card p-6 flex items-center gap-4">
          <Avatar src={profile.avatarUrl} name={profile.displayName} size="lg" ring />
          <div className="min-w-0">
            <p className="text-xl font-bold font-display text-slate-100 truncate">{profile.displayName}</p>
            <p className="text-sm text-slate-400 truncate">{profile.email}</p>
            <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full">
              {profile.role}
            </span>
          </div>
        </div>

        {/* Profile picture */}
        <div className="card p-6">
          <h2 className="font-bold font-display text-slate-100 mb-1">Profile picture</h2>
          <p className="text-sm text-slate-400 mb-4">Pick an avatar, or upload your own image.</p>

          <div className="grid grid-cols-6 gap-3 mb-4">
            {PRESET_AVATARS.map((url) => {
              const selected = profile.avatarUrl === url
              return (
                <button
                  key={url}
                  onClick={() => avatarMutation.mutate(url)}
                  className={clsx(
                    'rounded-full transition-all hover:scale-105',
                    selected ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-[color:var(--color-surface)]' : 'opacity-85 hover:opacity-100'
                  )}
                  title="Use this avatar"
                >
                  <Avatar src={url} size="md" />
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadCustom(f); e.target.value = '' }}
            />
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} loading={uploading}>
              <Icon name="share" className="w-4 h-4" /> Upload your own
            </Button>
            {profile.avatarUrl && (
              <Button variant="ghost" size="sm" onClick={() => avatarMutation.mutate('')}>
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-2">Accepts JPEG, PNG, GIF or WebP · up to 10&nbsp;MB</p>
          {avatarErr && <p className="text-sm text-danger mt-2">{avatarErr}</p>}
        </div>

        {/* Display name */}
        <div className="card p-6">
          <h2 className="font-bold font-display text-slate-100 mb-1">Display name</h2>
          <p className="text-sm text-slate-400 mb-4">This is how you appear to others in games and organizations.</p>
          <div className="flex gap-2">
            <input
              className={field}
              value={currentName}
              maxLength={100}
              onChange={(e) => setName(e.target.value)}
            />
            <Button
              onClick={() => nameMutation.mutate(currentName.trim())}
              loading={nameMutation.isPending}
              disabled={currentName.trim().length < 2 || currentName.trim() === nameInit}
            >
              Save
            </Button>
          </div>
          {nameMutation.isError && <p className="text-sm text-danger mt-2">Could not update name.</p>}
          {nameMsg && <p className="text-sm text-emerald-300 mt-2">{nameMsg}</p>}
        </div>

        {/* Password */}
        <div className="card p-6">
          <h2 className="font-bold font-display text-slate-100 mb-1">Change password</h2>
          <p className="text-sm text-slate-400 mb-4">Enter your current password, then choose a new one.</p>
          <div className="flex flex-col gap-3 max-w-sm">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Current password</label>
              <input type="password" autoComplete="current-password" className={field} value={curPw} onChange={(e) => setCurPw(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">New password</label>
              <input type="password" autoComplete="new-password" className={field} value={newPw} onChange={(e) => setNewPw(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Confirm new password</label>
              <input type="password" autoComplete="new-password" className={field} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
            </div>
            {pwErr && <p className="text-sm text-danger">{pwErr}</p>}
            {pwMsg && <p className="text-sm text-emerald-300">{pwMsg}</p>}
            <Button
              className="self-start"
              onClick={submitPassword}
              loading={pwMutation.isPending}
              disabled={!curPw || !newPw || !confirmPw}
            >
              <Icon name="admin" className="w-4 h-4" /> Update password
            </Button>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
