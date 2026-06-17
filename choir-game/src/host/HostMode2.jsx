import { useState } from 'react'
import Screen, { ScreenHeader } from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import ProgressBadge from '../components/ProgressBadge.jsx'
import BarChart from '../components/BarChart.jsx'
import { PHASE } from '../config.js'
import {
  mode2SetPhase,
  mode2Reveal,
  mode2Next,
  finishGame,
  computeMajority,
} from '../lib/room.js'

export default function HostMode2({ code, room }) {
  const [busy, setBusy] = useState(false)
  const idx = room.mode2?.currentQuestionIndex ?? 0
  const questions = room.mode2?.questions || []
  const q = questions[idx]
  const total = questions.length
  const isLast = idx >= total - 1

  if (!q) return null

  const phase = q.phase || PHASE.VOTE
  const playerCount = Object.keys(room.players || {}).length
  const voteCount = Object.keys(q.myVotes || {}).length
  const predictCount = Object.keys(q.predictions || {}).length
  const { majority, counts, total: votesTotal } = computeMajority(q.options, q.myVotes)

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
      <ProgressBadge current={idx + 1} total={total} label="질문" />
      <ScreenHeader emoji="💞" title="이심전심" />

      <div className="card mb-4">
        <p className="text-3xl font-bold leading-snug text-slate-900">
          {q.questionText}
        </p>
      </div>

      {phase === PHASE.REVEALED ? (
        <div className="card mb-4">
          <BarChart
            options={q.options}
            counts={counts}
            total={votesTotal}
            majority={q.majorityAnswer || majority}
          />
        </div>
      ) : (
        <div className="card mb-4 text-center">
          <div className="mb-1 text-xl font-bold text-slate-700">
            {phase === PHASE.VOTE ? '1단계 · 내 생각 고르기' : '2단계 · 다수 예측하기'}
          </div>
          <div className="text-2xl font-extrabold text-brand-700">
            {phase === PHASE.VOTE
              ? `${voteCount} / ${playerCount}명 투표 완료`
              : `${predictCount} / ${playerCount}명 예측 완료`}
          </div>
        </div>
      )}

      <div className="pb-4">
        {phase === PHASE.VOTE ? (
          <Button onClick={() => run(() => mode2SetPhase(code, idx, PHASE.PREDICT))} disabled={busy}>
            다수 예측 단계로 →
          </Button>
        ) : phase === PHASE.PREDICT ? (
          <Button variant="success" onClick={() => run(() => mode2Reveal(code, room))} disabled={busy}>
            결과 공개 →
          </Button>
        ) : isLast ? (
          <Button onClick={() => run(() => finishGame(code))} disabled={busy}>
            최종 점수판 🏆
          </Button>
        ) : (
          <Button onClick={() => run(() => mode2Next(code, room))} disabled={busy}>
            다음 질문 →
          </Button>
        )}
      </div>
    </Screen>
  )
}
