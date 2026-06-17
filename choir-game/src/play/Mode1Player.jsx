import Screen, { ScreenHeader } from '../components/Screen.jsx'
import PlayerBar from '../components/PlayerBar.jsx'
import ProgressBadge from '../components/ProgressBadge.jsx'
import OptionButton from '../components/OptionButton.jsx'
import Waiting from '../components/Waiting.jsx'
import { submitMode1Answer, playerName } from '../lib/room.js'
import { SCORE_CORRECT } from '../config.js'

// 모드1 참가자 화면 — "이 정보의 주인공은 누구일까요?" 4지선다
export default function Mode1Player({ room, code, playerId, name, score }) {
  const mode1 = room.mode1
  const idx = mode1?.currentQuestionIndex ?? 0
  const questions = mode1?.questions || []
  const total = questions.length
  const q = questions[idx]

  if (!q) {
    return (
      <Screen>
        <PlayerBar name={name} score={score} />
        <Waiting title="문제를 준비하는 중..." />
      </Screen>
    )
  }

  const myAnswer = q.answers?.[playerId]
  const revealed = Boolean(q.revealed)
  const choose = (pid) => {
    if (revealed) return
    submitMode1Answer(code, idx, playerId, pid)
  }

  const gotItRight = revealed && myAnswer === q.correctPlayerId

  return (
    <Screen>
      <PlayerBar name={name} score={score} />
      <ProgressBadge current={idx + 1} total={total} />
      <ScreenHeader emoji="🔎" title="우리 성가대를 맞혀봐요" />

      <div className="card mb-5">
        <p className="text-2xl font-bold leading-snug text-slate-900">
          {q.questionText}
        </p>
      </div>

      <div className="space-y-3">
        {q.options.map((pid, i) => (
          <OptionButton
            key={pid}
            index={i}
            disabled={revealed}
            selected={!revealed && myAnswer === pid}
            correct={revealed && pid === q.correctPlayerId}
            wrong={revealed && myAnswer === pid && pid !== q.correctPlayerId}
            onClick={() => choose(pid)}
          >
            {playerName(room, pid)}
          </OptionButton>
        ))}
      </div>

      {!revealed ? (
        <p className="mt-5 text-center text-lg text-slate-500">
          {myAnswer
            ? '제출됐어요! 정답 공개 전까지 바꿀 수 있어요.'
            : '한 명을 골라 주세요.'}
        </p>
      ) : (
        <div
          className={[
            'animate-pop mt-5 rounded-2xl px-4 py-4 text-center',
            gotItRight ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700',
          ].join(' ')}
        >
          <div className="text-2xl font-extrabold">
            {gotItRight ? `🎉 정답! +${SCORE_CORRECT}점` : myAnswer ? '아쉬워요!' : '시간 초과'}
          </div>
          <div className="mt-1 text-xl">
            정답은 <b>{playerName(room, q.correctPlayerId)}</b> 님!
          </div>
        </div>
      )}
    </Screen>
  )
}
