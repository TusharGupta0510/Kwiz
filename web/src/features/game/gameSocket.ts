import { stompClient } from '@services/websocket/stompClient'
import { useGameStore } from './gameSlice'
import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse } from '@apptypes/api.types'
import type { QuestionBroadcast, LeaderboardEntry, LobbyPlayer } from '@apptypes/game.types'

export function subscribeToGameTopics(sessionId: string) {
  const store = useGameStore.getState()

  // Host lobby — player joined
  stompClient.subscribe<LobbyPlayer[]>(
    `/topic/game/${sessionId}/lobby`,
    (players) => store.setLobbyPlayers(players)
  )

  // Question broadcast
  stompClient.subscribe<QuestionBroadcast>(
    `/topic/game/${sessionId}/question`,
    (question) => {
      store.setCurrentQuestion(question)
      store.setGameState('QUESTION')
    }
  )

  // Answer reveal — correct option IDs
  stompClient.subscribe<{ questionId: string; correctOptionIds: string[] }>(
    `/topic/game/${sessionId}/answer-reveal`,
    ({ correctOptionIds }) => {
      store.setCorrectOptionIds(correctOptionIds)
      store.setGameState('ANSWER_REVEAL')
    }
  )

  // Leaderboard between rounds
  stompClient.subscribe<LeaderboardEntry[]>(
    `/topic/game/${sessionId}/leaderboard`,
    (entries) => {
      store.setLeaderboard(entries)
      store.setGameState('LEADERBOARD')
    }
  )

  // Game finished — final standings
  stompClient.subscribe<LeaderboardEntry[]>(
    `/topic/game/${sessionId}/finished`,
    (entries) => {
      store.setLeaderboard(entries)
      store.setGameState('FINISHED')
    }
  )

  // Per-player answer result (private)
  stompClient.subscribe(
    '/user/queue/game/answer-result',
    (result) => store.setAnswerResult(result as ReturnType<typeof store.setAnswerResult extends (r: infer R) => void ? (r: R) => R : never>)
  )
}

export function unsubscribeFromGameTopics(sessionId: string) {
  const topics = [
    `/topic/game/${sessionId}/lobby`,
    `/topic/game/${sessionId}/question`,
    `/topic/game/${sessionId}/answer-reveal`,
    `/topic/game/${sessionId}/leaderboard`,
    `/topic/game/${sessionId}/finished`,
    '/user/queue/game/answer-result',
  ]
  topics.forEach((t) => stompClient.unsubscribe(t))
}

export function sendAnswer(sessionId: string, selectedOptionIds: string[], answerText?: string) {
  const { playerId } = useGameStore.getState()
  stompClient.publish('/app/game/answer', { sessionId, selectedOptionIds, answerText, playerId })
}

/**
 * Reconcile the lobby roster from the server. WebSocket lobby broadcasts are
 * incremental (fired on each join); this pulls the authoritative current list
 * so a host that subscribes late or reconnects sees everyone already waiting.
 */
export async function fetchLobbyRoster(sessionId: string) {
  const res = await apiClient.get<ApiResponse<LobbyPlayer[]>>(ENDPOINTS.game.lobby(sessionId))
  useGameStore.getState().setLobbyPlayers(res.data.data ?? [])
}

/**
 * Self-heal a missed `/question` broadcast: if the store has no current
 * question, ask the server whether a question is on screen and, if so, adopt
 * it. Prevents host/players getting stuck on a blank screen when the push
 * arrived during a route transition.
 */
export async function syncCurrentQuestion(sessionId: string) {
  const store = useGameStore.getState()
  if (store.currentQuestion) return
  const res = await apiClient.get<ApiResponse<QuestionBroadcast | null>>(
    ENDPOINTS.game.currentQuestion(sessionId)
  )
  const question = res.data.data
  if (question) {
    store.setCurrentQuestion(question)
    store.setGameState('QUESTION')
  }
}

