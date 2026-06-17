// ───────────────────────────────────────────────────────────
// 게임 규칙 상수 — 한 곳에서 쉽게 조정
// ───────────────────────────────────────────────────────────

// 정답/적중 시 기본 점수
export const SCORE_CORRECT = 10

// 모드1(우리 성가대를 맞혀봐요)에서 출제할 최대 문제 수
export const MODE1_MAX_QUESTIONS = 8

// 한 문제의 보기 수 (참가자 이름 4명). 참가자가 4명 미만이면
// 가능한 만큼만 보기로 사용한다.
export const MODE1_OPTION_COUNT = 4

// 한 명의 참가자가 모드1에서 '정답'이 되는 최대 횟수(편중 방지, 소프트 캡)
export const MODE1_MAX_CORRECT_PER_PLAYER = 2

// 방 상태 값 (Firebase rooms/{code}/status)
export const STATUS = {
  WAITING: 'waiting', // 입장 대기
  MODE1_COLLECT: 'mode1_collect', // 모드1: 프로필 정보 수집
  MODE1_QUIZ: 'mode1_quiz', // 모드1: 퀴즈 진행
  MODE2: 'mode2', // 모드2: 이심전심
  FINISHED: 'finished', // 최종 점수판
}

// 모드2 한 문제의 진행 단계 (questions/{i}/phase)
export const PHASE = {
  VOTE: 'vote', // 1차: 내 생각 고르기
  PREDICT: 'predict', // 2차: 다수 예측하기
  REVEALED: 'revealed', // 결과 공개
}
