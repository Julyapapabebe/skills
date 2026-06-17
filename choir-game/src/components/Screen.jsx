// 모바일 세로 화면을 기준으로 한 공통 페이지 레이아웃.
// wide 옵션을 켜면 진행자용 큰 화면(가로)에 맞춰 넓어진다.
export default function Screen({ children, wide = false, className = '' }) {
  return (
    <div className="flex min-h-screen flex-col items-center px-4 py-6">
      <div
        className={[
          'flex w-full flex-1 flex-col',
          wide ? 'max-w-3xl' : 'max-w-md',
          className,
        ].join(' ')}
      >
        {children}
      </div>
    </div>
  )
}

// 화면 상단 제목 + 부제
export function ScreenHeader({ title, subtitle, emoji }) {
  return (
    <header className="mb-5 text-center">
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900">
        {emoji ? <span className="mr-1">{emoji}</span> : null}
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-2 text-xl text-slate-600">{subtitle}</p>
      ) : null}
    </header>
  )
}
