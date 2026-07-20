import { useEffect, useRef, useState } from 'react'

export function useGameTimer(initialSeconds: number, onExpire?: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  const start = () => {
    if (intervalRef.current) return
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!)
          intervalRef.current = null
          onExpireRef.current?.()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const reset = (seconds: number) => {
    clearInterval(intervalRef.current!)
    intervalRef.current = null
    setSecondsLeft(seconds)
  }

  useEffect(() => () => clearInterval(intervalRef.current!), [])

  const progress = (secondsLeft / initialSeconds) * 100

  return { secondsLeft, progress, start, reset }
}
