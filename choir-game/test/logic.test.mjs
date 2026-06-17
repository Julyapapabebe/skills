// ───────────────────────────────────────────────────────────
// 게임 도메인 로직 통합 테스트 (브라우저 없이 Node 에서 실행)
//
// db.js 의 데모(mock) 구현은 메모리 트리로 동작하므로, 실제 화면이
// 호출하는 것과 똑같은 room.js 함수들을 그대로 호출해 한 판을
// 시뮬레이션하고 점수까지 검증한다.
//
//   실행:  node test/logic.test.mjs
// ───────────────────────────────────────────────────────────
import assert from 'node:assert/strict'
import {
  createRoom,
  joinRoom,
  getRoom,
  saveProfile,
  startMode1Collect,
  startMode1Quiz,
  generateMode1Questions,
  submitMode1Answer,
  mode1Reveal,
  startMode2,
  submitMode2Vote,
  submitMode2Prediction,
  mode2SetPhase,
  mode2Reveal,
  computeMajority,
  finishGame,
  getScoreboard,
} from '../src/lib/room.js'
import { STATUS, PHASE, SCORE_CORRECT } from '../src/config.js'

let passed = 0
function check(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++
      console.log(`  ✓ ${name}`)
    })
    .catch((e) => {
      console.error(`  ✗ ${name}\n    ${e.message}`)
      process.exitCode = 1
      throw e
    })
}

// ── 순수 함수 ────────────────────────────────────────────────
async function pureTests() {
  console.log('순수 함수')

  await check('computeMajority: 최다 득표를 고른다', () => {
    const { majority, counts, total } = computeMajority(
      ['치킨', '분식', '국밥'],
      { a: '치킨', b: '치킨', c: '분식' },
    )
    assert.equal(majority, '치킨')
    assert.equal(counts['치킨'], 2)
    assert.equal(counts['분식'], 1)
    assert.equal(counts['국밥'], 0)
    assert.equal(total, 3)
  })

  await check('computeMajority: 동점이면 보기 순서가 빠른 쪽', () => {
    const { majority } = computeMajority(['치킨', '분식'], { a: '치킨', b: '분식' })
    assert.equal(majority, '치킨')
  })

  await check('computeMajority: 투표가 없으면 첫 보기, total 0', () => {
    const { majority, total } = computeMajority(['A', 'B'], {})
    assert.equal(majority, 'A')
    assert.equal(total, 0)
  })

  await check('getScoreboard: 점수 내림차순, 동점은 이름순', () => {
    const board = getScoreboard({
      p1: { name: '가', score: 10 },
      p2: { name: '나', score: 30 },
      p3: { name: '다', score: 10 },
    })
    assert.deepEqual(
      board.map((r) => r.name),
      ['나', '가', '다'],
    )
    assert.equal(board[0].score, 30)
  })

  await check('generateMode1Questions: 정답은 보기에 있고 유일하다', () => {
    const players = {
      a: { name: '가', profile: { part: '소프라노', dawnPrayer: '매일', hobby: '등산' } },
      b: { name: '나', profile: { part: '알토', dawnPrayer: '가끔', hobby: '낚시' } },
      c: { name: '다', profile: { part: '테너', dawnPrayer: '주 1~2회', hobby: '독서' } },
      d: { name: '라', profile: { part: '베이스', dawnPrayer: '거의 안 감', hobby: '요리' } },
      e: { name: '마', profile: { part: '소프라노', dawnPrayer: '매일', hobby: '그림' } },
    }
    const qs = generateMode1Questions(players)
    assert.ok(qs.length > 0, '문제가 1개 이상 생성돼야 함')
    for (const q of qs) {
      assert.ok(q.questionText && q.questionText.length > 0)
      assert.ok(q.options.includes(q.correctPlayerId), '정답이 보기에 포함돼야 함')
      assert.ok(q.options.length >= 2 && q.options.length <= 4)
      // 보기 중 해당 필드 값이 일치하는 사람은 정답 1명뿐이어야 한다
      const matching = q.options.filter(
        (pid) => String(players[pid]?.profile?.[q.field] ?? '') === valueOf(q, players),
      )
      assert.equal(matching.length, 1, `보기 안의 정답이 유일해야 함 (${q.questionText})`)
    }
    // 같은 (필드|값) 문제가 중복되지 않아야 한다
    const keys = qs.map((q) => `${q.field}|${valueOf(q, players)}`)
    assert.equal(new Set(keys).size, keys.length, '중복 문제가 없어야 함')
  })
}

// 정답 플레이어의 해당 필드 값(테스트 헬퍼)
function valueOf(q, players) {
  return String(players[q.correctPlayerId].profile[q.field])
}

// ── 전체 게임 시뮬레이션 ─────────────────────────────────────
async function gameTests() {
  console.log('전체 게임 시뮬레이션')

  const code = await createRoom('host-1')
  await check('createRoom: 4자리 코드와 waiting 상태', async () => {
    assert.match(code, /^\d{4}$/)
    const room = await getRoom(code)
    assert.equal(room.status, STATUS.WAITING)
  })

  // 5명 입장
  const names = ['가집사', '나권사', '다성도', '라집사', '마장로']
  const ids = {}
  for (const n of names) {
    const { playerId } = await joinRoom(code, n)
    ids[n] = playerId
  }

  await check('joinRoom: 5명 입장, 점수 0', async () => {
    const room = await getRoom(code)
    assert.equal(Object.keys(room.players).length, 5)
    assert.ok(Object.values(room.players).every((p) => p.score === 0))
  })

  await check('joinRoom: 같은 이름은 재접속(같은 playerId)', async () => {
    const again = await joinRoom(code, '가집사')
    assert.equal(again.playerId, ids['가집사'])
    assert.equal(again.resumed, true)
    const room = await getRoom(code)
    assert.equal(Object.keys(room.players).length, 5, '중복 생성 금지')
  })

  await check('joinRoom: 없는 방은 오류', async () => {
    await assert.rejects(() => joinRoom('0000', '아무개'))
  })

  // 프로필 수집
  await startMode1Collect(code)
  const profiles = {
    가집사: { part: '소프라노', years: '4~6년', dawnPrayer: '매일', hobby: '등산', favoriteSong: '주 하나님', reason: '친구 권유' },
    나권사: { part: '알토', years: '7~10년', dawnPrayer: '가끔', hobby: '낚시', favoriteSong: '내 영혼', reason: '은혜받아서' },
    다성도: { part: '테너', years: '1~3년', dawnPrayer: '주 1~2회', hobby: '독서', favoriteSong: '거룩한 성', reason: '목사님 권유' },
    라집사: { part: '베이스', years: '10년 이상', dawnPrayer: '거의 안 감', hobby: '요리', favoriteSong: '주를 앙모', reason: '가족 추천' },
    마장로: { part: '소프라노', years: '1년 미만', dawnPrayer: '매일', hobby: '그림', favoriteSong: '시온의 영광', reason: '찬양이 좋아서' },
  }
  for (const n of names) await saveProfile(code, ids[n], profiles[n])

  await check('saveProfile: status=mode1_collect, 5명 모두 제출', async () => {
    const room = await getRoom(code)
    assert.equal(room.status, STATUS.MODE1_COLLECT)
    assert.equal(Object.values(room.players).filter((p) => p.profile).length, 5)
  })

  // 모드1 퀴즈 시작
  let room = await getRoom(code)
  const qCount = await startMode1Quiz(code, room.players)
  await check('startMode1Quiz: 문제 생성 + status=mode1_quiz', async () => {
    assert.ok(qCount >= 1)
    const r = await getRoom(code)
    assert.equal(r.status, STATUS.MODE1_QUIZ)
    assert.equal(r.mode1.currentQuestionIndex, 0)
  })

  // Q0: 모두 정답을 제출 → 모두 +10
  room = await getRoom(code)
  const q0 = room.mode1.questions[0]
  for (const n of names) await submitMode1Answer(code, 0, ids[n], q0.correctPlayerId)

  await check('mode1Reveal: 정답자 전원 +10점', async () => {
    const before = await getRoom(code)
    await mode1Reveal(code, before)
    const after = await getRoom(code)
    for (const n of names) {
      assert.equal(after.players[ids[n]].score, SCORE_CORRECT, `${n} 점수`)
    }
    assert.equal(after.mode1.questions[0].revealed, true)
  })

  await check('mode1Reveal: 두 번 호출해도 중복 채점 안 됨(멱등)', async () => {
    const r = await getRoom(code)
    await mode1Reveal(code, r) // 이미 revealed 라 무시돼야 함
    const after = await getRoom(code)
    for (const n of names) {
      assert.equal(after.players[ids[n]].score, SCORE_CORRECT, `${n} 점수 유지`)
    }
  })

  // 모드2 시작
  const m2count = await startMode2(code)
  await check('startMode2: status=mode2, phase=vote', async () => {
    assert.ok(m2count >= 1)
    const r = await getRoom(code)
    assert.equal(r.status, STATUS.MODE2)
    assert.equal(r.mode2.questions[0].phase, PHASE.VOTE)
  })

  // 1차 투표: 치킨 3표(가,나,다) / 분식 2표(라,마) → 다수=치킨
  room = await getRoom(code)
  const opts = room.mode2.questions[0].options // ['치킨','분식','국밥','커피·디저트']
  const chicken = opts[0]
  const bunsik = opts[1]
  await submitMode2Vote(code, 0, ids['가집사'], chicken)
  await submitMode2Vote(code, 0, ids['나권사'], chicken)
  await submitMode2Vote(code, 0, ids['다성도'], chicken)
  await submitMode2Vote(code, 0, ids['라집사'], bunsik)
  await submitMode2Vote(code, 0, ids['마장로'], bunsik)

  // 2차 예측: 가,나 = 치킨(적중) / 다,라,마 = 분식(빗나감)
  await mode2SetPhase(code, 0, PHASE.PREDICT)
  await submitMode2Prediction(code, 0, ids['가집사'], chicken)
  await submitMode2Prediction(code, 0, ids['나권사'], chicken)
  await submitMode2Prediction(code, 0, ids['다성도'], bunsik)
  await submitMode2Prediction(code, 0, ids['라집사'], bunsik)
  await submitMode2Prediction(code, 0, ids['마장로'], bunsik)

  await check('mode2Reveal: 다수=치킨, 예측 적중자만 +10', async () => {
    const before = await getRoom(code)
    await mode2Reveal(code, before)
    const after = await getRoom(code)
    const q = after.mode2.questions[0]
    assert.equal(q.phase, PHASE.REVEALED)
    assert.equal(q.majorityAnswer, chicken)
    // 가,나 는 모드1(10) + 모드2(10) = 20
    assert.equal(after.players[ids['가집사']].score, 20)
    assert.equal(after.players[ids['나권사']].score, 20)
    // 다,라,마 는 모드1(10)만
    assert.equal(after.players[ids['다성도']].score, 10)
    assert.equal(after.players[ids['라집사']].score, 10)
    assert.equal(after.players[ids['마장로']].score, 10)
  })

  await check('finishGame + getScoreboard: 1등은 20점', async () => {
    await finishGame(code)
    const r = await getRoom(code)
    assert.equal(r.status, STATUS.FINISHED)
    const board = getScoreboard(r.players)
    assert.equal(board[0].score, 20)
    assert.equal(board[board.length - 1].score, 10)
  })
}

// ── 실행 ─────────────────────────────────────────────────────
async function main() {
  await pureTests()
  await gameTests()
  console.log(`\n✅ 통과: ${passed}개 검사`)
}

main().catch((e) => {
  console.error('\n❌ 테스트 실패:', e.message)
  process.exit(1)
})
