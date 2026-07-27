import { useEffect } from 'react'
import { stompClient } from '@services/websocket/stompClient'
import { useAuthStore } from '@app/store'

export function useWebSocket(sessionId: string | null) {
  const token = useAuthStore((s) => s.token)

  useEffect(() => {
    if (!sessionId) return
    // Ensure a live connection. connect() is idempotent, so calling it from
    // every game screen reuses the same socket. We intentionally DO NOT
    // disconnect on unmount: navigating lobby → question → leaderboard must
    // keep the same socket so in-flight broadcasts (e.g. the /question push
    // fired the instant the host starts) are never dropped mid-transition.
    stompClient.connect(token ?? '').catch((e) => console.error('WS connect failed', e))
  }, [sessionId, token])

  const whenConnected = (): Promise<void> => stompClient.connect(token ?? '')

  const subscribe = <T>(destination: string, handler: (payload: T) => void) => {
    stompClient.subscribe<T>(destination, handler)
  }

  const publish = <T>(destination: string, body: T) => {
    stompClient.publish(destination, body)
  }

  const unsubscribe = (destination: string) => {
    stompClient.unsubscribe(destination)
  }

  return { subscribe, publish, unsubscribe, whenConnected }
}
