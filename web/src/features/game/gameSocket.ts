import { stompClient } from '@services/websocket/stompClient'
import { useGameStore } from './gameSlice'
import type { QuestionBroadcast, LeaderboardEntry, LobbyPlayer } from '@types/game.types'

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

export function sendAnswer(sessionId: string, selectedOptionIds: string[]) {
  const { playerId } = useGameStore.getState()
  stompClient.publish('/app/game/answer', { sessionId, selectedOptionIds, playerId })
}
