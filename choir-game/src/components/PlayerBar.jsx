// 참가자 화면 상단 바 — 항상 내 이름과 점수를 보여 줘 방향을 잃지 않게 한다.
export default function PlayerBar({ name, score = 0 }) {
  return (
    <div className="mb-5 flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
      <span className="truncate pr-2 text-xl font-bold text-slate-800">
        👤 {name}
      </span>
      <span className="shrink-0 text-xl font-extrabold text-brand-700">
        {score}점
      </span>
    </div>
  )
}
