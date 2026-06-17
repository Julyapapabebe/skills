// 단계 전환 사이 대기 화면 — "진행자를 기다리는 중..."
export default function Waiting({
  title = '진행자를 기다리는 중...',
  message = '잠시만 기다려 주세요. 다음 순서가 곧 시작됩니다.',
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <div className="mb-6 flex gap-2" aria-hidden="true">
        <span className="h-4 w-4 animate-bounce rounded-full bg-brand-600 [animation-delay:-0.3s]" />
        <span className="h-4 w-4 animate-bounce rounded-full bg-brand-600 [animation-delay:-0.15s]" />
        <span className="h-4 w-4 animate-bounce rounded-full bg-brand-600" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
      <p className="mt-3 text-xl text-slate-600">{message}</p>
    </div>
  )
}
