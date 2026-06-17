import { useState } from 'react'
import Screen, { ScreenHeader } from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import PlayerBar from '../components/PlayerBar.jsx'
import { PROFILE_QUESTIONS } from '../data/profileQuestions.js'
import { saveProfile } from '../lib/room.js'

// 모드1 정보 수집 단계.
// 제출 후에는 요약을 보여 주고, 진행자가 다음으로 넘기기 전까지
// '수정하기'로 다시 입력할 수 있다. (잘못 눌러도 되돌릴 수 있게)
export default function ProfileForm({ code, playerId, name, score, existingProfile }) {
  const [profile, setProfile] = useState(() => existingProfile || {})
  const [submitted, setSubmitted] = useState(Boolean(existingProfile))
  const [editing, setEditing] = useState(!existingProfile)
  const [busy, setBusy] = useState(false)

  const setField = (key, value) =>
    setProfile((prev) => ({ ...prev, [key]: value }))

  const allAnswered = PROFILE_QUESTIONS.every(
    (q) => (profile[q.key] || '').toString().trim() !== '',
  )

  const submit = async () => {
    setBusy(true)
    try {
      await saveProfile(code, playerId, profile)
      setSubmitted(true)
      setEditing(false)
    } finally {
      setBusy(false)
    }
  }

  // 제출 완료 요약 화면
  if (submitted && !editing) {
    return (
      <Screen>
        <PlayerBar name={name} score={score} />
        <ScreenHeader emoji="✅" title="정보 제출 완료!" subtitle="다른 분들을 기다리는 중이에요" />
        <div className="card space-y-3">
          {PROFILE_QUESTIONS.map((q) => (
            <div key={q.key} className="border-b border-slate-100 pb-2 last:border-0">
              <div className="text-base text-slate-500">{q.label}</div>
              <div className="text-xl font-bold text-slate-900">
                {profile[q.key] || '—'}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Button variant="secondary" onClick={() => setEditing(true)}>
            ✏️ 입력 내용 수정
          </Button>
        </div>
        <p className="mt-4 text-center text-lg text-slate-500">
          입력한 정보로 깜짝 퀴즈가 만들어져요!
        </p>
      </Screen>
    )
  }

  return (
    <Screen>
      <PlayerBar name={name} score={score} />
      <ScreenHeader
        emoji="📝"
        title="나를 소개해요"
        subtitle="입력한 정보로 서로를 맞히는 퀴즈가 열려요"
      />

      <div className="space-y-5">
        {PROFILE_QUESTIONS.map((q) => (
          <div key={q.key} className="card">
            <div className="mb-3 text-xl font-bold text-slate-800">{q.label}</div>

            {q.type === 'choice' ? (
              <div className="grid grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const active = profile[q.key] === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setField(q.key, opt)}
                      className={[
                        'min-h-touch rounded-xl px-3 py-3 text-xl font-bold transition-colors',
                        active
                          ? 'bg-brand-700 text-white ring-2 ring-brand-700'
                          : 'bg-white text-slate-800 ring-2 ring-slate-200 hover:bg-slate-50',
                      ].join(' ')}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            ) : (
              <input
                className="input"
                placeholder={q.placeholder || ''}
                maxLength={40}
                value={profile[q.key] || ''}
                onChange={(e) => setField(q.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>

      {!allAnswered ? (
        <p className="mt-4 text-center text-lg text-slate-500">
          모든 칸을 채우면 제출할 수 있어요.
        </p>
      ) : null}

      <div className="mt-4 pb-4">
        <Button onClick={submit} disabled={!allAnswered || busy}>
          {busy ? '제출하는 중...' : '제출하기'}
        </Button>
      </div>
    </Screen>
  )
}
