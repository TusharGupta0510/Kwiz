import { create } from 'zustand'
import type { GameState, QuestionBroadcast, LeaderboardEntry, AnswerResult, LobbyPlayer } from '@apptypes/game.types'

interface GameStore {
  sessionId: string | null
  pin: string | null
  playerId: string | null
  nickname: string | null
  gameState: GameState | null
  currentQuestion: QuestionBroadcast | null
  selectedOptionIds: string[]
  submitted: boolean
  answerResult: AnswerResult | null
  leaderboard: LeaderboardEntry[]
  lobbyPlayers: LobbyPlayer[]
  correctOptionIds: string[]

  setSession: (sessionId: string, pin: string) => void
  setPlayer: (playerId: string, nickname: string) => void
  setGameState: (state: GameState) => void
  setCurrentQuestion: (question: QuestionBroadcast) => void
  // single=true (MCQ/TRUE_FALSE) replaces the selection; single=false (MSQ) toggles it
  toggleOption: (optionId: string, single: boolean) => void
  markSubmitted: () => void
  setAnswerResult: (result: AnswerResult) => void
  setLeaderboard: (entries: LeaderboardEntry[]) => void
  setLobbyPlayers: (players: LobbyPlayer[]) => void
  setCorrectOptionIds: (ids: string[]) => void
  reset: () => void
}

export const useGameStore = create<GameStore>((set) => ({
  sessionId: null,
  pin: null,
  playerId: null,
  nickname: null,
  gameState: null,
  currentQuestion: null,
  selectedOptionIds: [],
  submitted: false,
  answerResult: null,
  leaderboard: [],
  lobbyPlayers: [],
  correctOptionIds: [],

  setSession: (sessionId, pin) => set({ sessionId, pin }),
  setPlayer: (playerId, nickname) => set({ playerId, nickname }),
  setGameState: (gameState) => set({ gameState }),
  setCurrentQuestion: (question) => set({ currentQuestion: question, selectedOptionIds: [], submitted: false, answerResult: null, correctOptionIds: [] }),
  toggleOption: (optionId, single) => set((s) => {
    if (single) return { selectedOptionIds: [optionId] }
    const has = s.selectedOptionIds.includes(optionId)
    return { selectedOptionIds: has ? s.selectedOptionIds.filter((id) => id !== optionId) : [...s.selectedOptionIds, optionId] }
  }),
  markSubmitted: () => set({ submitted: true }),
  setAnswerResult: (result) => set({ answerResult: result }),
  setLeaderboard: (entries) => set({ leaderboard: entries }),
  setLobbyPlayers: (players) => set({ lobbyPlayers: players }),
  setCorrectOptionIds: (ids) => set({ correctOptionIds: ids }),
  reset: () => set({
    sessionId: null, pin: null, playerId: null, nickname: null,
    gameState: null, currentQuestion: null, selectedOptionIds: [], submitted: false,
    answerResult: null, leaderboard: [], lobbyPlayers: [], correctOptionIds: [],
  }),
}))
