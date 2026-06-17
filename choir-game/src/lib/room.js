// ───────────────────────────────────────────────────────────
// 게임 도메인 로직 — 방 생성/입장, 단계 전환, 문제 생성, 채점
// 모든 쓰기는 db.js 를 통해 Firebase(또는 데모 모드)로 전달된다.
// ───────────────────────────────────────────────────────────
import { db } from './db.js'
import {
  STATUS,
  PHASE,
  SCORE_CORRECT,
  MODE1_MAX_QUESTIONS,
  MODE1_OPTION_COUNT,
  MODE1_MAX_CORRECT_PER_PLAYER,
} from '../config.js'
import { PROFILE_QUESTIONS } from '../data/profileQuestions.js'
import { MODE2_QUESTIONS } from '../data/mode2Questions.js'

// ── 작은 유틸 ────────────────────────────────────────────────
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function sample(arr, n) {
  return shuffle(arr).slice(0, n)
}

const roomPath = (code) => `rooms/${code}`

// ── 방 생성 / 조회 / 입장 ────────────────────────────────────

export async function createRoom(hostId) {
  let code = ''
  for (let i = 0; i < 10; i++) {
    code = String(Math.floor(1000 + Math.random() * 9000))
    const existing = await db.get(roomPath(code))
    if (!existing) break
  }
  await db.set(roomPath(code), {
    status: STATUS.WAITING,
    createdAt: db.now(),
    hostId,
  })
  return code
}

export function getRoom(code) {
  return db.get(roomPath(code))
}

// 참가자 입장 — 같은 이름이 이미 있으면 그 사람으로 복귀(이름 기반 재접속)
export async function joinRoom(code, rawName) {
  const name = (rawName || '').trim()
  if (!name) throw new Error('이름을 입력해 주세요.')

  const room = await db.get(roomPath(code))
  if (!room) throw new Error('방을 찾을 수 없어요. 방 코드를 다시 확인해 주세요.')

  const players = room.players || {}
  const existing = Object.entries(players).find(
    ([, p]) => (p.name || '').trim() === name,
  )
  if (existing) {
    return { playerId: existing[0], resumed: true }
  }

  const playerId = await db.push(`${roomPath(code)}/players`, {
    name,
    joinedAt: db.now(),
    score: 0,
  })
  return { playerId, resumed: false }
}

// ── 단계 전환(진행자) ────────────────────────────────────────

export function setStatus(code, status) {
  return db.update(roomPath(code), { status })
}

export function startMode1Collect(code) {
  return db.update(roomPath(code), { status: STATUS.MODE1_COLLECT })
}

export function saveProfile(code, playerId, profile) {
  return db.set(`${roomPath(code)}/players/${playerId}/profile`, profile)
}

// ── 모드1: 우리 성가대를 맞혀봐요 ────────────────────────────

// 수집된 프로필로부터 "이 정보의 주인공은?" 4지선다 문제를 생성
export function generateMode1Questions(playersObj) {
  const players = Object.entries(playersObj || {}).map(([id, p]) => ({
    id,
    ...p,
  }))
  const withProfile = players.filter((p) => p.profile)

  // (필드, 값, 주인공) 사실 후보 모으기
  const facts = []
  for (const q of PROFILE_QUESTIONS) {
    if (!q.quizable) continue
    for (const p of withProfile) {
      const value = p.profile[q.key]
      if (value == null || String(value).trim() === '') continue
      facts.push({
        field: q.key,
        value: String(value),
        pid: p.id,
        makeQuestion: q.makeQuestion,
      })
    }
  }

  function build(relaxCap) {
    const questions = []
    const correctCount = {}
    const usedFieldValue = new Set()
    for (const fact of shuffle(facts)) {
      if (questions.length >= MODE1_MAX_QUESTIONS) break
      const fv = `${fact.field}|${fact.value}`
      if (usedFieldValue.has(fv)) continue
      if (
        !relaxCap &&
        (correctCount[fact.pid] || 0) >= MODE1_MAX_CORRECT_PER_PLAYER
      )
        continue

      // 오답 보기: 같은 필드 값이 다른 참가자들
      const distractorPool = players.filter(
        (p) =>
          p.id !== fact.pid &&
          String(p.profile?.[fact.field] ?? '') !== fact.value,
      )
      const need = Math.min(MODE1_OPTION_COUNT - 1, distractorPool.length)
      if (need < 1) continue // 최소 1개의 오답은 있어야 선택지가 성립

      const distractors = sample(distractorPool, need)
      const options = shuffle([fact.pid, ...distractors.map((d) => d.id)])
      questions.push({
        questionText: fact.makeQuestion(fact.value),
        field: fact.field,
        options,
        correctPlayerId: fact.pid,
        revealed: false,
      })
      usedFieldValue.add(fv)
      correctCount[fact.pid] = (correctCount[fact.pid] || 0) + 1
    }
    return questions
  }

  // 1차: 편중 방지 캡 적용 → 너무 적게 나오면 캡을 풀고 재시도
  let questions = build(false)
  if (questions.length < 3) {
    const relaxed = build(true)
    if (relaxed.length > questions.length) questions = relaxed
  }
  return questions
}

export async function startMode1Quiz(code, playersObj) {
  const questions = generateMode1Questions(playersObj)
  if (questions.length === 0) {
    throw new Error('문제를 만들 수 없어요. 참가자들의 정보 입력과 인원 수를 확인해 주세요.')
  }
  await db.set(`${roomPath(code)}/mode1`, {
    currentQuestionIndex: 0,
    questions,
  })
  await db.update(roomPath(code), { status: STATUS.MODE1_QUIZ })
  return questions.length
}

export function submitMode1Answer(code, qIndex, playerId, chosenPlayerId) {
  return db.set(
    `${roomPath(code)}/mode1/questions/${qIndex}/answers/${playerId}`,
    chosenPlayerId,
  )
}

export async function mode1Next(code, room) {
  const total = (room.mode1?.questions || []).length
  const next = (room.mode1?.currentQuestionIndex ?? 0) + 1
  if (next >= total) return false
  await db.update(`${roomPath(code)}/mode1`, { currentQuestionIndex: next })
  return true
}

export async function mode1Reveal(code, room) {
  const idx = room.mode1?.currentQuestionIndex ?? 0
  const q = room.mode1?.questions?.[idx]
  if (!q || q.revealed) return
  const answers = q.answers || {}
  const players = room.players || {}
  const updates = { [`mode1/questions/${idx}/revealed`]: true }
  for (const [pid, chosen] of Object.entries(answers)) {
    if (chosen === q.correctPlayerId && players[pid]) {
      updates[`players/${pid}/score`] = (players[pid].score || 0) + SCORE_CORRECT
    }
  }
  await db.update(roomPath(code), updates)
}

// ── 모드2: 이심전심 ──────────────────────────────────────────

export async function startMode2(code) {
  const questions = MODE2_QUESTIONS.map((q) => ({
    questionText: q.questionText,
    options: q.options,
    phase: PHASE.VOTE,
  }))
  await db.set(`${roomPath(code)}/mode2`, {
    currentQuestionIndex: 0,
    questions,
  })
  await db.update(roomPath(code), { status: STATUS.MODE2 })
  return questions.length
}

export function submitMode2Vote(code, qIndex, playerId, option) {
  return db.set(
    `${roomPath(code)}/mode2/questions/${qIndex}/myVotes/${playerId}`,
    option,
  )
}

export function submitMode2Prediction(code, qIndex, playerId, option) {
  return db.set(
    `${roomPath(code)}/mode2/questions/${qIndex}/predictions/${playerId}`,
    option,
  )
}

export function mode2SetPhase(code, qIndex, phase) {
  return db.set(`${roomPath(code)}/mode2/questions/${qIndex}/phase`, phase)
}

// 옵션별 득표 집계 + 다수표 계산 (동점이면 보기 순서가 빠른 쪽)
export function computeMajority(options, votesObj) {
  const counts = {}
  for (const o of options) counts[o] = 0
  for (const v of Object.values(votesObj || {})) {
    counts[v] = (counts[v] || 0) + 1
  }
  let majority = options[0]
  let max = -1
  for (const o of options) {
    if ((counts[o] || 0) > max) {
      max = counts[o]
      majority = o
    }
  }
  const total = Object.values(counts).reduce((s, n) => s + n, 0)
  return { majority, counts, total }
}

export async function mode2Reveal(code, room) {
  const idx = room.mode2?.currentQuestionIndex ?? 0
  const q = room.mode2?.questions?.[idx]
  if (!q || q.phase === PHASE.REVEALED) return
  const { majority } = computeMajority(q.options, q.myVotes)
  const predictions = q.predictions || {}
  const players = room.players || {}
  const updates = {
    [`mode2/questions/${idx}/phase`]: PHASE.REVEALED,
    [`mode2/questions/${idx}/majorityAnswer`]: majority,
  }
  for (const [pid, pred] of Object.entries(predictions)) {
    if (pred === majority && players[pid]) {
      updates[`players/${pid}/score`] = (players[pid].score || 0) + SCORE_CORRECT
    }
  }
  await db.update(roomPath(code), updates)
}

export async function mode2Next(code, room) {
  const total = (room.mode2?.questions || []).length
  const next = (room.mode2?.currentQuestionIndex ?? 0) + 1
  if (next >= total) return false
  await db.update(`${roomPath(code)}/mode2`, { currentQuestionIndex: next })
  return true
}

export function finishGame(code) {
  return db.update(roomPath(code), { status: STATUS.FINISHED })
}

// ── 조회 헬퍼 ────────────────────────────────────────────────

export function getScoreboard(playersObj) {
  return Object.entries(playersObj || {})
    .map(([id, p]) => ({
      id,
      name: p.name || '',
      score: p.score || 0,
      profile: p.profile || null,
    }))
    .sort(
      (a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ko'),
    )
}

export function playerName(room, pid) {
  return room?.players?.[pid]?.name || '?'
}

export function countSubmittedProfiles(playersObj) {
  return Object.values(playersObj || {}).filter((p) => p.profile).length
}
