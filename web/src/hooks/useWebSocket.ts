import { useEffect, useRef } from 'react'
import { stompClient } from '@services/websocket/stompClient'
import { useAuthStore } from '@app/store'

export function useWebSocket(sessionId: string | null) {
  const token = useAuthStore((s) => s.token)
  const connected = useRef(false)
  const connectPromise = useRef<Promise<void> | null>(null)

  useEffect(() => {
    if (!sessionId) return
    if (stompClient.connected) { connected.current = true; return }
    if (connected.current) return

    connectPromise.current = stompClient.connect(token ?? '').then(() => {
      connected.current = true
    })

    return () => {
      stompClient.disconnect()
      connected.current = false
      connectPromise.current = null
    }
  }, [sessionId, token])

  const whenConnected = (): Promise<void> => {
    if (stompClient.connected) return Promise.resolve()
    return connectPromise.current ?? Promise.reject(new Error('WebSocket not initialised'))
  }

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
