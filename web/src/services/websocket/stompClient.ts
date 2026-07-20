import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

type MessageHandler<T> = (payload: T) => void

class StompClientWrapper {
  private client: Client | null = null
  private subscriptions = new Map<string, StompSubscription>()

  connect(token: string): Promise<void> {
    if (this.client?.connected) return Promise.resolve()
    return new Promise((resolve, reject) => {
      this.client = new Client({
        webSocketFactory: () =>
          new SockJS(import.meta.env.VITE_WS_URL ?? 'http://localhost:8080/ws'),
        connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
        reconnectDelay: 3000,
        onConnect: () => resolve(),
        onStompError: (frame) => reject(new Error(frame.headers['message'])),
      })
      this.client.activate()
    })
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
  }

  get connected(): boolean {
    return this.client?.connected ?? false
  }
}

export const stompClient = new StompClientWrapper()
