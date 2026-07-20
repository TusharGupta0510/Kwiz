// Auth state lives in Zustand (store.ts). No Redux slice needed.
// This file re-exports the auth store selectors for convenience.
export { useAuthStore } from '@app/store'
