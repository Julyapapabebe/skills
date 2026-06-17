// 진행 상황 표시 — "3번 문제 / 총 8문제" 처럼 항상 위치를 알려준다.
export default function ProgressBadge({ current, total, label = '문제' }) {
  return (
    <div className="mb-4 text-center">
      <span className="inline-block rounded-full bg-brand-100 px-4 py-1.5 text-lg font-bold text-brand-800">
        {current}번 {label} / 총 {total}{label}
      </span>
    </div>
  )
}
