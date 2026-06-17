// 카카오톡 인앱 브라우저에서 멈출 때를 대비한 작은 안내 문구
export default function BrowserHint() {
  return (
    <p className="mt-6 text-center text-base leading-relaxed text-slate-500">
      화면이 멈추면 우측 상단 메뉴(⋮)에서
      <br />
      <b>'다른 브라우저로 열기'</b>(크롬·사파리)를 눌러 주세요.
    </p>
  )
}
