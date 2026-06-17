import { useState } from 'react'
import Screen, { ScreenHeader } from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import ProgressBadge from '../components/ProgressBadge.jsx'
import OptionButton from '../components/OptionButton.jsx'
import { STATUS } from '../config.js'
import {
  startMode1Quiz,
  mode1Next,
  mode1Reveal,
  startMode2,
  playerName,
  countSubmittedProfiles,
} from '../lib/room.js'

export default function HostMode1({ code, room }) {
  if (room.status === STATUS.MODE1_COLLECT) {
    return <CollectView code={code} room={room} />
  }
  return <QuizView code={code} room={room} />
}

// ── 정보 수집 단계 ──
function CollectView({ code, room }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const players = room.players || {}
  const list = Object.entries(players)
    .map(([id, p]) => ({ id, name: p.name, done: Boolean(p.profile) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
  const total = list.length
  const submitted = countSubmittedProfiles(players)

  const startQuiz = async () => {
    setBusy(true)
    setErr('')
    try {
      await startMode1Quiz(code, players)
    } catch (e) {
      setErr(e.message || '퀴즈를 시작할 수 없어요.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen wide>
      <ScreenHeader emoji="📝" title="모드1 · 정보 수집 중" subtitle="단원들이 자기 소개를 입력하고 있어요" />

      <div className="card mb-4 text-center">
        <div className="text-2xl font-extrabold text-brand-700">
          {submitted} / {total}명 제출 완료
        </div>
      </div>

      <div className="card mb-4">
        <div className="flex flex-wrap gap-2">
          {list.map((p) => (
            <span
              key={p.id}
              className={[
                'rounded-full px-4 py-2 text-xl font-bold ring-1',
                p.done
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : 'bg-slate-50 text-slate-400 ring-slate-200',
              ].join(' ')}
            >
              {p.done ? '✓ ' : '… '}
              {p.name}
            </span>
          ))}
        </div>
      </div>

      {err ? (
        <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-center text-lg font-semibold text-red-700">
          {err}
        </p>
      ) : null}

      <div className="pb-4">
        <Button onClick={startQuiz} disabled={busy || submitted < 1}>
          퀴즈 시작하기 →
        </Button>
        {submitted < total ? (
          <p className="mt-2 text-center text-base text-amber-700">
            아직 다 제출하지 않았어요. 기다렸다가 시작하면 더 좋아요.
          </p>
        ) : null}
      </div>
    </Screen>
  )
}

// ── 퀴즈 진행 단계 ──
function QuizView({ code, room }) {
  const [busy, setBusy] = useState(false)
  const idx = room.mode1?.currentQuestionIndex ?? 0
  const questions = room.mode1?.questions || []
  const q = questions[idx]
  const total = questions.length
  const isLast = idx >= total - 1

  if (!q) return null

  const answered = Object.keys(q.answers || {}).length
  const playerCount = Object.keys(room.players || {}).length
  const revealed = Boolean(q.revealed)

  const run = async (fn) => {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen wide>
      <ProgressBadge current={idx + 1} total={total} />
      <ScreenHeader emoji="🔎" title="우리 성가대를 맞혀봐요" />

      <div className="card mb-4">
        <p className="text-3xl font-bold leading-snug text-slate-900">
          {q.questionText}
        </p>
      </div>

      <div className="mb-4 space-y-3">
        {q.options.map((pid, i) => (
          <OptionButton
            key={pid}
            index={i}
            disabled
            correct={revealed && pid === q.correctPlayerId}
          >
            {playerName(room, pid)}
          </OptionButton>
        ))}
      </div>

      <div className="card mb-4 text-center text-xl font-bold text-slate-700">
        {revealed ? (
          <span className="text-emerald-700">
            정답: {playerName(room, q.correctPlayerId)} 님
          </span>
        ) : (
          <span>
            답을 고른 단원: {answered} / {playerCount}명
          </span>
        )}
      </div>

      <div className="pb-4">
        {!revealed ? (
          <Button variant="success" onClick={() => run(() => mode1Reveal(code, room))} disabled={busy}>
            정답 공개 →
          </Button>
        ) : isLast ? (
          <Button onClick={() => run(() => startMode2(code))} disabled={busy}>
            모드2 시작 · 이심전심 →
          </Button>
        ) : (
          <Button onClick={() => run(() => mode1Next(code, room))} disabled={busy}>
            다음 문제 →
          </Button>
        )}
      </div>
    </Screen>
  )
}
