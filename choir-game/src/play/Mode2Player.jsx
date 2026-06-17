import Screen, { ScreenHeader } from '../components/Screen.jsx'
import PlayerBar from '../components/PlayerBar.jsx'
import ProgressBadge from '../components/ProgressBadge.jsx'
import OptionButton from '../components/OptionButton.jsx'
import BarChart from '../components/BarChart.jsx'
import Waiting from '../components/Waiting.jsx'
import {
  submitMode2Vote,
  submitMode2Prediction,
  computeMajority,
} from '../lib/room.js'
import { PHASE, SCORE_CORRECT } from '../config.js'

// 모드2 참가자 화면 — 이심전심 (1차 내 생각 → 2차 다수 예측 → 결과)
export default function Mode2Player({ room, code, playerId, name, score }) {
  const mode2 = room.mode2
  const idx = mode2?.currentQuestionIndex ?? 0
  const questions = mode2?.questions || []
  const total = questions.length
  const q = questions[idx]

  if (!q) {
    return (
      <Screen>
        <PlayerBar name={name} score={score} />
        <Waiting title="질문을 준비하는 중..." />
      </Screen>
    )
  }

  const phase = q.phase || PHASE.VOTE
  const myVote = q.myVotes?.[playerId]
  const myPrediction = q.predictions?.[playerId]

  return (
    <Screen>
      <PlayerBar name={name} score={score} />
      <ProgressBadge current={idx + 1} total={total} label="질문" />
      <ScreenHeader emoji="💞" title="이심전심" />

      <div className="card mb-5">
        <p className="text-2xl font-bold leading-snug text-slate-900">
          {q.questionText}
        </p>
      </div>

      {phase === PHASE.VOTE ? (
        <VotePhase q={q} myVote={myVote} onPick={(o) => submitMode2Vote(code, idx, playerId, o)} />
      ) : phase === PHASE.PREDICT ? (
        <PredictPhase
          q={q}
          myVote={myVote}
          myPrediction={myPrediction}
          onPick={(o) => submitMode2Prediction(code, idx, playerId, o)}
        />
      ) : (
        <RevealPhase q={q} myVote={myVote} myPrediction={myPrediction} />
      )}
    </Screen>
  )
}

function VotePhase({ q, myVote, onPick }) {
  return (
    <>
      <h3 className="mb-3 text-center text-xl font-bold text-brand-700">
        1단계 · 내 생각을 솔직하게 골라요
      </h3>
      <div className="space-y-3">
        {q.options.map((opt, i) => (
          <OptionButton key={opt} index={i} selected={myVote === opt} onClick={() => onPick(opt)}>
            {opt}
          </OptionButton>
        ))}
      </div>
      <p className="mt-5 text-center text-lg text-slate-500">
        {myVote ? '골랐어요! 바꿔도 괜찮아요.' : '마음에 드는 답을 골라 주세요.'}
      </p>
    </>
  )
}

function PredictPhase({ q, myVote, myPrediction, onPick }) {
  return (
    <>
      <h3 className="mb-3 text-center text-xl font-bold text-brand-700">
        2단계 · 다수가 무엇을 골랐을까요?
      </h3>
      {myVote ? (
        <p className="mb-3 text-center text-lg text-slate-500">
          (내가 고른 답: <b className="text-slate-700">{myVote}</b>)
        </p>
      ) : null}
      <div className="space-y-3">
        {q.options.map((opt, i) => (
          <OptionButton
            key={opt}
            index={i}
            selected={myPrediction === opt}
            onClick={() => onPick(opt)}
          >
            {opt}
          </OptionButton>
        ))}
      </div>
      <p className="mt-5 text-center text-lg text-slate-500">
        {myPrediction ? '예측 완료! 바꿀 수 있어요.' : '다수가 골랐을 답을 예측해 보세요.'}
      </p>
    </>
  )
}

function RevealPhase({ q, myVote, myPrediction }) {
  const { majority, counts, total } = computeMajority(q.options, q.myVotes)
  const hit = myPrediction && myPrediction === majority

  return (
    <>
      <BarChart
        options={q.options}
        counts={counts}
        total={total}
        majority={majority}
        myVote={myVote}
      />
      <div
        className={[
          'animate-pop mt-5 rounded-2xl px-4 py-4 text-center',
          hit ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700',
        ].join(' ')}
      >
        <div className="text-2xl font-extrabold">
          {hit ? `🎉 마음이 통했어요! +${SCORE_CORRECT}점` : '아쉽지만 다음 기회에!'}
        </div>
        <div className="mt-1 text-xl">
          다수의 선택은 <b>{majority}</b>
          {myPrediction ? (
            <>
              {' '}· 내 예측: <b>{myPrediction}</b>
            </>
          ) : null}
        </div>
      </div>
    </>
  )
}
