import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../gameSlice'
import PodiumScreen from '../shared/PodiumScreen'
import Button from '@components/common/Button'

export default function PlayerResultPage() {
  const { leaderboard, nickname, reset } = useGameStore()
  const navigate = useNavigate()

  const myEntry = leaderboard.find((e) => e.nickname === nickname)

  const handleDone = () => {
    reset()
    navigate('/join', { replace: true })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-800 to-brand-600 flex flex-col items-center px-4 py-8">
      <PodiumScreen entries={leaderboard} />

      {myEntry && (
        <div className="mt-6 bg-[color:var(--color-surface)]/20 rounded-2xl px-8 py-4 text-center">
          <p className="text-white/80 text-sm">Your final rank</p>
          <p className="text-5xl font-black text-white">#{myEntry.rank}</p>
          <p className="text-white/70 text-sm mt-1">{myEntry.score.toLocaleString()} points</p>
        </div>
      )}

      <Button variant="secondary" size="lg" className="mt-8" onClick={handleDone}>
        Play again
      </Button>
    </div>
  )
}
