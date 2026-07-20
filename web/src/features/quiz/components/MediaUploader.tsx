import { useRef, useState } from 'react'
import { quizApi } from '../quizApi'
import Spinner from '@components/common/Spinner'

interface MediaUploaderProps {
  currentUrl?: string
  onUpload: (url: string) => void
}

export default function MediaUploader({ currentUrl, onUpload }: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    setUploading(true)
    try {
      const res = await quizApi.uploadMedia(file)
      onUpload(res.data.data.url)
    } catch {
      setError('Upload failed. Max 10MB, images and MP4 only.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {currentUrl && (
        <img src={currentUrl} alt="Question media" className="w-full max-h-36 object-contain rounded-lg border border-slate-700" />
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-400 hover:border-brand-400 hover:text-brand-400 transition-colors flex items-center justify-center gap-2"
        disabled={uploading}
      >
        {uploading ? <Spinner size="sm" /> : '📎'}
        {uploading ? 'Uploading...' : currentUrl ? 'Replace media' : 'Add image or video'}
      </button>
      {error && <p className="text-xs text-danger">{error}</p>}
      <input ref={inputRef} type="file" accept="image/*,video/mp4" className="hidden" onChange={handleChange} />
    </div>
  )
}
