import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

type MessageHandler<T> = (payload: T) => void

// SockJS connects over HTTP(S) and upgrades internally — it REJECTS ws:///wss://
// URLs. Normalise whatever is configured (env vars often use ws://) so a live
// STOMP connection is actually established.
function resolveSockJsUrl(): string {
  const raw = import.meta.env.VITE_WS_URL ?? 'http://localhost:8080/ws'
  return raw.replace(/^ws:\/\//i, 'http://').replace(/^wss:\/\//i, 'https://')
}

class StompClientWrapper {
  private client: Client | null = null
  private subscriptions = new Map<string, StompSubscription>()
  private connectPromise: Promise<void> | null = null

  connect(token: string): Promise<void> {
    if (this.client?.connected) return Promise.resolve()
    // Reuse an in-flight connection instead of activating a second client.
    if (this.connectPromise) return this.connectPromise
    this.connectPromise = new Promise((resolve, reject) => {
      this.client = new Client({
        webSocketFactory: () => new SockJS(resolveSockJsUrl()),
        connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
        reconnectDelay: 3000,
        onConnect: () => resolve(),
        onStompError: (frame) => {
          this.connectPromise = null
          reject(new Error(frame.headers['message']))
        },
      })
      this.client.activate()
    })
    return this.connectPromise
  }

  subscribe<T>(destination: string, handler: MessageHandler<T>): void {
    if (!this.client?.connected) throw new Error('STOMP not connected')
    const sub = this.client.subscribe(destination, (msg: IMessage) => {
      handler(JSON.parse(msg.body) as T)
    })
    this.subscriptions.set(destination, sub)
  }

  unsubscribe(destination: string): void {
    this.subscriptions.get(destination)?.unsubscribe()
    this.subscriptions.delete(destination)
  }

  publish<T>(destination: string, body: T): void {
    if (!this.client?.connected) throw new Error('STOMP not connected')
    this.client.publish({
      destination,
      body: JSON.stringify(body),
    })
  }

  disconnect(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe())
    this.subscriptions.clear()
    this.client?.deactivate()
    this.client = null
    this.connectPromise = null
  }

  get connected(): boolean {
    return this.client?.connected ?? false
  }
}

export const stompClient = new StompClientWrapper()
