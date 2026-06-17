const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

// 4지선다 등에서 쓰는 큰 선택 버튼.
// state: selected(내 선택) / correct(정답) / wrong(내가 고른 오답)
export default function OptionButton({
  children,
  index,
  selected = false,
  correct = false,
  wrong = false,
  disabled = false,
  onClick,
}) {
  let style = 'bg-white text-slate-900 ring-2 ring-slate-200 hover:bg-slate-50'
  let badge = 'bg-slate-100 text-slate-600'
  if (correct) {
    style = 'bg-emerald-600 text-white ring-2 ring-emerald-600'
    badge = 'bg-white/25 text-white'
  } else if (wrong) {
    style = 'bg-red-50 text-red-700 ring-2 ring-red-300'
    badge = 'bg-red-200 text-red-800'
  } else if (selected) {
    style = 'bg-brand-700 text-white ring-2 ring-brand-700'
    badge = 'bg-white/25 text-white'
  }

  return (
    <button
      type="button"
      data-testid="option"
      disabled={disabled}
      onClick={onClick}
      className={[
        'flex min-h-[64px] w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left',
        'text-2xl font-bold transition-colors disabled:opacity-100',
        style,
      ].join(' ')}
    >
      {typeof index === 'number' ? (
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xl font-extrabold ${badge}`}
        >
          {LETTERS[index] || index + 1}
        </span>
      ) : null}
      <span className="flex-1 break-keep">{children}</span>
      {correct ? <span className="text-2xl">✓</span> : null}
    </button>
  )
}
