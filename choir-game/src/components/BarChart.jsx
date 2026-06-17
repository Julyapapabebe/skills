// 모드2 결과 분포 막대그래프 (HTML/CSS 막대 — 폰트 깨짐 없음)
// 다수표 막대는 강조 색으로 표시한다.
export default function BarChart({ options, counts, total, majority, myVote }) {
  const max = Math.max(1, ...options.map((o) => counts[o] || 0))
  return (
    <div className="space-y-3">
      {options.map((opt) => {
        const n = counts[opt] || 0
        const pct = Math.round((n / max) * 100)
        const isMajority = opt === majority
        const isMine = opt === myVote
        return (
          <div key={opt}>
            <div className="mb-1 flex items-center justify-between text-lg">
              <span className="font-bold text-slate-800">
                {opt}
                {isMine ? (
                  <span className="ml-2 text-base font-bold text-brand-700">
                    (내 선택)
                  </span>
                ) : null}
              </span>
              <span className="font-bold text-slate-600">
                {n}표
                {total ? (
                  <span className="ml-1 text-base font-normal text-slate-400">
                    ({Math.round((n / total) * 100)}%)
                  </span>
                ) : null}
              </span>
            </div>
            <div className="h-9 w-full overflow-hidden rounded-xl bg-slate-100">
              <div
                className={[
                  'animate-grow flex h-full items-center justify-end rounded-xl pr-3 text-base font-bold text-white',
                  isMajority ? 'bg-brand-600' : 'bg-slate-400',
                ].join(' ')}
                style={{ width: `${Math.max(pct, n > 0 ? 12 : 4)}%` }}
              >
                {isMajority ? '다수 👑' : ''}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
