interface QrCodeDisplayProps {
  src: string        // base64 data URL from backend
  pin: string
  joinUrl: string
  size?: number
}

export default function QrCodeDisplay({ src, pin, joinUrl, size = 200 }: QrCodeDisplayProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <img src={src} alt="Join QR code" width={size} height={size} className="rounded-xl border-4 border-white shadow-lg" />
      <div className="text-center">
        <p className="text-sm text-slate-400 uppercase tracking-widest">Game PIN</p>
        <p className="text-4xl font-black tracking-widest text-brand-300">{pin}</p>
        <p className="text-xs text-slate-500 mt-1 break-all">{joinUrl}</p>
      </div>
    </div>
  )
}
