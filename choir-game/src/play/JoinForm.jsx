import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen, { ScreenHeader } from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import BrowserHint from '../components/BrowserHint.jsx'
import DemoBanner from '../components/DemoBanner.jsx'
import { joinRoom } from '../lib/room.js'

// 참가자 입장 화면.
// fixedCode=true 이면 링크의 ?room= 으로 방 코드가 정해진 상태 →
// 이름만 입력. 그렇지 않으면 방 코드도 직접 입력한다.
export default function JoinForm({
  initialCode = '',
  fixedCode = false,
  error = '',
  onJoined,
}) {
  const navigate = useNavigate()
  const [code, setCode] = useState(initialCode)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(error)

  useEffect(() => {
    setErr(error)
  }, [error])

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    const c = code.trim()
    if (!fixedCode && !/^\d{4}$/.test(c)) {
      setErr('방 코드 4자리를 입력해 주세요.')
      return
    }
    if (!name.trim()) {
      setErr('이름을 입력해 주세요.')
      return
    }
    setBusy(true)
    try {
      const { playerId } = await joinRoom(c, name)
      onJoined(c, playerId, name.trim())
    } catch (e2) {
      setErr(e2.message || '입장에 실패했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <ScreenHeader emoji="🎶" title="게임 입장" subtitle="이름을 입력하고 들어오세요" />
      <DemoBanner />

      <form onSubmit={submit} className="card space-y-5">
        {fixedCode ? (
          <div className="rounded-2xl bg-brand-50 px-4 py-3 text-center">
            <div className="text-lg text-slate-600">방 코드</div>
            <div className="text-3xl font-extrabold tracking-widest text-brand-700">
              {code}
            </div>
          </div>
        ) : (
          <div>
            <label className="mb-2 block text-xl font-bold text-slate-700">
              방 코드 (숫자 4자리)
            </label>
            <input
              className="input text-center tracking-[0.4em]"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              placeholder="4821"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
          </div>
        )}

        <div>
          <label className="mb-2 block text-xl font-bold text-slate-700">
            이름
          </label>
          <input
            className="input"
            placeholder="예: 김집사"
            maxLength={12}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus={fixedCode}
          />
        </div>

        {err ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-lg font-semibold text-red-700">
            {err}
          </p>
        ) : null}

        <Button type="submit" disabled={busy}>
          {busy ? '입장하는 중...' : '입장하기'}
        </Button>
      </form>

      <button
        type="button"
        onClick={() => navigate('/')}
        className="mt-4 min-h-touch text-lg font-semibold text-slate-500"
      >
        ← 처음으로
      </button>

      <BrowserHint />
    </Screen>
  )
}
