import type { LeaderboardEntry } from '@apptypes/game.types'
import clsx from 'clsx'

interface PodiumScreenProps {
  entries: LeaderboardEntry[]
}

const PODIUM_HEIGHTS = ['h-32', 'h-24', 'h-20']
const PODIUM_COLORS  = ['bg-yellow-400', 'bg-gray-300', 'bg-amber-600']
const MEDALS         = ['🥇', '🥈', '🥉']

export default function PodiumScreen({ entries }: PodiumScreenProps) {
  const top3 = entries.slice(0, 3)
  // Reorder for podium display: 2nd, 1st, 3rd
  const display = [top3[1], top3[0], top3[2]].filter(Boolean) as LeaderboardEntry[]

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <h2 className="text-3xl font-black text-white drop-shadow">Final Results</h2>
      <div className="flex items-end justify-center gap-3">
        {display.map((entry, i) => {
          const originalRank = top3.indexOf(entry)
          return (
            <div key={entry.playerId} className="flex flex-col items-center gap-2">
              <span className="text-3xl">{MEDALS[originalRank]}</span>
              <div className="w-24 text-center">
                <p className="font-bold text-white text-sm truncate">{entry.nickname}</p>
                <p className="text-white/80 text-xs">{entry.score.toLocaleString()} pts</p>
              </div>
              <div className={clsx('w-24 rounded-t-xl flex items-end justify-center pb-2', PODIUM_HEIGHTS[originalRank], PODIUM_COLORS[originalRank])}>
                <span className="text-2xl font-black text-white">{originalRank + 1}</span>
              </div>
            </div>
          )
        })}
      </div>

      {entries.length > 3 && (
        <div className="w-full max-w-sm bg-[color:var(--color-surface)]/10 rounded-2xl overflow-hidden">
          {entries.slice(3).map((entry) => (
            <div key={entry.playerId} className="flex items-center justify-between px-4 py-2 border-b border-white/10 last:border-0">
              <span className="text-white font-medium text-sm">#{entry.rank} {entry.nickname}</span>
              <span className="text-white/70 text-sm">{entry.score.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
