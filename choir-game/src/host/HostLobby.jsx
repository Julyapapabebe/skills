import { useState } from 'react'
import Screen, { ScreenHeader } from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import CopyButton from '../components/CopyButton.jsx'
import QRCodeView from '../components/QRCodeView.jsx'
import DemoBanner from '../components/DemoBanner.jsx'
import { startMode1Collect } from '../lib/room.js'

// 진행자 대기실 — 방 코드/링크 공유 + 입장 현황 + 게임 시작
export default function HostLobby({ code, room, onNewRoom }) {
  const link = `${window.location.origin}/?room=${code}`
  const [showQR, setShowQR] = useState(false)
  const [busy, setBusy] = useState(false)

  const players = Object.entries(room.players || {})
    .map(([id, p]) => ({ id, name: p.name, joinedAt: p.joinedAt || 0 }))
    .sort((a, b) => a.joinedAt - b.joinedAt)

  const start = async () => {
    setBusy(true)
    try {
      await startMode1Collect(code)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen wide>
      <ScreenHeader emoji="🎤" title="방이 열렸어요!" subtitle="링크를 단톡방에 공유하세요" />
      <DemoBanner />

      {/* 방 코드 */}
      <div className="card mb-4 text-center">
        <div className="text-xl text-slate-500">방 코드</div>
        <div className="text-6xl font-extrabold tracking-[0.2em] text-brand-700">
          {code}
        </div>
      </div>

      {/* 참가용 링크 */}
      <div className="card mb-4">
        <div className="mb-2 text-lg font-bold text-slate-700">참가용 링크</div>
        <div className="mb-3 break-all rounded-xl bg-slate-50 px-4 py-3 text-lg text-slate-700">
          {link}
        </div>
        <CopyButton text={link}>📋 링크 복사</CopyButton>
        <p className="mt-2 text-center text-base text-slate-500">
          카카오톡 단톡방에 붙여넣으면, 단원들은 이름만 입력해 입장해요.
        </p>
        <button
          type="button"
          onClick={() => setShowQR((v) => !v)}
          className="mt-3 min-h-touch w-full text-lg font-semibold text-brand-700"
        >
          {showQR ? 'QR 코드 숨기기' : '🔳 QR 코드 보기 (큰 화면용)'}
        </button>
        {showQR ? (
          <div className="mt-3 flex flex-col items-center">
            <QRCodeView text={link} />
            <p className="mt-2 text-base text-slate-500">휴대폰 카메라로 찍어도 입장돼요.</p>
          </div>
        ) : null}
      </div>

      {/* 입장 현황 */}
      <div className="card mb-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xl font-bold text-slate-800">입장한 단원</span>
          <span className="text-2xl font-extrabold text-brand-700">
            {players.length}명
          </span>
        </div>
        {players.length === 0 ? (
          <p className="py-3 text-center text-lg text-slate-500">
            아직 입장한 단원이 없어요. 링크를 공유해 주세요.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {players.map((p) => (
              <span
                key={p.id}
                className="rounded-full bg-brand-50 px-4 py-2 text-xl font-bold text-brand-800 ring-1 ring-brand-200"
              >
                {p.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 pb-4">
        <Button onClick={start} disabled={busy || players.length === 0}>
          모드1 시작 · 우리 성가대를 맞혀봐요
        </Button>
        {players.length > 0 && players.length < 4 ? (
          <p className="text-center text-base text-amber-700">
            * 퀴즈는 4명 이상일 때 더 재미있어요. (지금 {players.length}명)
          </p>
        ) : null}
        <button
          type="button"
          onClick={onNewRoom}
          className="min-h-touch w-full text-lg font-semibold text-slate-500"
        >
          새 방 만들기 (코드 새로 발급)
        </button>
      </div>
    </Screen>
  )
}
