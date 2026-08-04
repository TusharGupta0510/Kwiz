import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { useAuthStore } from '@app/store'
import Spinner from '@components/common/Spinner'
import AppShell from '@components/layout/AppShell'

// Lazy-load all feature pages — players should not load the admin bundle
const LoginPage         = lazy(() => import('@features/auth/pages/LoginPage'))
const RegisterPage      = lazy(() => import('@features/auth/pages/RegisterPage'))
const JoinPage          = lazy(() => import('@features/game/player/JoinPage'))
const PlayerLobbyPage   = lazy(() => import('@features/game/player/PlayerLobbyPage'))
const AnswerPage        = lazy(() => import('@features/game/player/AnswerPage'))
const PlayerResultPage  = lazy(() => import('@features/game/player/PlayerResultPage'))
const HostLobbyPage     = lazy(() => import('@features/game/host/HostLobbyPage'))
const QuestionBroadcastPage = lazy(() => import('@features/game/host/QuestionBroadcastPage'))
const LeaderboardPage   = lazy(() => import('@features/game/host/LeaderboardPage'))
const QuizListPage      = lazy(() => import('@features/quiz/pages/QuizListPage'))
const DiscoverPage      = lazy(() => import('@features/quiz/pages/DiscoverPage'))
const QuizEditorPage    = lazy(() => import('@features/quiz/pages/QuizEditorPage'))
const OrgDashboardPage  = lazy(() => import('@features/organization/pages/OrgDashboardPage'))
const JoinOrgPage       = lazy(() => import('@features/organization/pages/JoinOrgPage'))
const ReportsListPage   = lazy(() => import('@features/analytics/pages/ReportsListPage'))
const GameSummaryPage   = lazy(() => import('@features/analytics/pages/GameSummaryPage'))
const AdminDashboardPage = lazy(() => import('@features/admin/pages/AdminDashboardPage'))
const AdminUserDetailPage = lazy(() => import('@features/admin/pages/AdminUserDetailPage'))
const AdminOrgDetailPage = lazy(() => import('@features/admin/pages/AdminOrgDetailPage'))
const AdminGroupDetailPage = lazy(() => import('@features/admin/pages/AdminGroupDetailPage'))
const AdminQuizDetailPage = lazy(() => import('@features/admin/pages/AdminQuizDetailPage'))
const ProfilePage       = lazy(() => import('@features/user/pages/ProfilePage'))

function AuthGuard({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function AdminGuard({ children }: { children: React.ReactNode }) {
  const role = useAuthStore((s) => s.role)
  return role === 'SUPER_ADMIN' ? <>{children}</> : <Navigate to="/" replace />
}

const wrap = (el: React.ReactNode) => (
  <Suspense fallback={<Spinner fullScreen />}>{el}</Suspense>
)

export const router = createBrowserRouter([
  // Public — no shell
  { path: '/login',    element: wrap(<LoginPage />) },
  { path: '/register', element: wrap(<RegisterPage />) },
  { path: '/join',     element: wrap(<JoinPage />) },
  { path: '/join-org', element: wrap(<JoinOrgPage />) },

  // Player game flow — no shell (full screen)
  { path: '/game/:sessionId/lobby',   element: wrap(<PlayerLobbyPage />) },
  { path: '/game/:sessionId/answer',  element: wrap(<AnswerPage />) },
  { path: '/game/:sessionId/result',  element: wrap(<PlayerResultPage />) },

  // Authenticated — with AppShell
  {
    element: <AuthGuard><AppShell /></AuthGuard>,
    children: [
      { index: true, element: <Navigate to="/quizzes" replace /> },
      { path: '/quizzes',            element: wrap(<QuizListPage />) },
      { path: '/discover',           element: wrap(<DiscoverPage />) },
      { path: '/quizzes/new',        element: wrap(<QuizEditorPage />) },
      { path: '/quizzes/:id/edit',   element: wrap(<QuizEditorPage />) },
      { path: '/host/:sessionId',         element: wrap(<HostLobbyPage />) },
      { path: '/host/:sessionId/question', element: wrap(<QuestionBroadcastPage />) },
      { path: '/host/:sessionId/leaderboard', element: wrap(<LeaderboardPage />) },
      { path: '/organizations',      element: wrap(<OrgDashboardPage />) },
      { path: '/profile',            element: wrap(<ProfilePage />) },
      { path: '/reports',            element: wrap(<ReportsListPage />) },
      { path: '/reports/:id',        element: wrap(<GameSummaryPage />) },
      { path: '/analytics/:id',      element: wrap(<GameSummaryPage />) },
    ],
  },

  // Super Admin — with AppShell + role guard
  {
    element: <AuthGuard><AdminGuard><AppShell /></AdminGuard></AuthGuard>,
    children: [
      { path: '/admin', element: wrap(<AdminDashboardPage />) },
      { path: '/admin/users/:id', element: wrap(<AdminUserDetailPage />) },
      { path: '/admin/organizations/:id', element: wrap(<AdminOrgDetailPage />) },
      { path: '/admin/groups/:id', element: wrap(<AdminGroupDetailPage />) },
      { path: '/admin/quizzes/:id', element: wrap(<AdminQuizDetailPage />) },
    ],
  },

  { path: '*', element: <Navigate to="/" replace /> },
])
