import { isMock } from '../lib/db.js'

// 데모 모드(=Firebase 미설정)일 때만 보이는 안내 띠.
// 실제 여러 휴대폰으로 함께 하려면 Firebase 설정이 필요함을 알린다.
export default function DemoBanner() {
  if (!isMock) return null
  return (
    <div className="mb-4 rounded-2xl bg-amber-200/70 px-4 py-3 text-center text-base font-semibold text-amber-900 ring-1 ring-amber-300">
      ⚠️ 데모 모드입니다 — 같은 브라우저의 여러 탭끼리만 동기화돼요.
      <br />
      실제 휴대폰으로 함께 하려면 Firebase 설정(.env)을 채워 주세요.
    </div>
  )
}
