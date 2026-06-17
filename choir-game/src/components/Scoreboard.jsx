import { getScoreboard } from '../lib/room.js'

const MEDALS = ['🥇', '🥈', '🥉']

// 순위표 — 1~3등 강조, 본인(highlightId)이 있으면 강조 표시
export default function Scoreboard({ players, highlightId = null, max = 0 }) {
  let rows = getScoreboard(players)
  if (max > 0) rows = rows.slice(0, max)

  if (rows.length === 0) {
    return (
      <p className="py-8 text-center text-xl text-slate-500">
        아직 참가자가 없어요.
      </p>
    )
  }

  return (
    <ol className="space-y-2.5">
      {rows.map((p, i) => {
        const isMe = highlightId && p.id === highlightId
        const isTop3 = i < 3
        return (
          <li
            key={p.id}
            className={[
              'flex items-center gap-3 rounded-2xl px-4 py-3',
              isMe
                ? 'bg-brand-50 ring-2 ring-brand-500'
                : isTop3
                  ? 'bg-amber-100'
                  : 'bg-white ring-1 ring-slate-200',
            ].join(' ')}
          >
            <span className="w-10 shrink-0 text-center text-2xl font-extrabold text-slate-700">
              {MEDALS[i] || i + 1}
            </span>
            <span className="flex-1 truncate text-2xl font-bold text-slate-900">
              {p.name}
              {isMe ? (
                <span className="ml-2 text-lg font-bold text-brand-700">
                  (나)
                </span>
              ) : null}
            </span>
            <span className="shrink-0 text-2xl font-extrabold text-brand-700">
              {p.score}점
            </span>
          </li>
        )
      })}
    </ol>
  )
}
