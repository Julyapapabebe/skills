// ───────────────────────────────────────────────────────────
// 모드1 정보 수집 단계에서 참가자가 입력하는 프로필 질문
//
// 각 항목:
//   key      : Firebase profile 안에 저장되는 필드명
//   label    : 참가자에게 보여줄 질문
//   type     : 'choice'(보기 선택) | 'text'(자유 입력)
//   options  : choice 일 때 보기 목록
//   quizable : 모드1 퀴즈 문제로 출제할지 여부
//   makeQuestion(value) : 그 값으로 "누구일까요?" 문제 문구를 만드는 함수
// ───────────────────────────────────────────────────────────

export const PROFILE_QUESTIONS = [
  {
    key: 'part',
    label: '성가대에서 맡은 파트는?',
    type: 'choice',
    options: ['소프라노', '알토', '테너', '베이스'],
    quizable: true,
    makeQuestion: (v) => `파트가 '${v}'인 단원은 누구일까요?`,
  },
  {
    key: 'years',
    label: '성가대 활동 연차는?',
    type: 'choice',
    options: ['1년 미만', '1~3년', '4~6년', '7~10년', '10년 이상'],
    quizable: true,
    makeQuestion: (v) => `성가대 활동 '${v}'인 단원은 누구일까요?`,
  },
  {
    key: 'dawnPrayer',
    label: '새벽 기도 출석은 얼마나 자주?',
    type: 'choice',
    options: ['매일', '주 1~2회', '가끔', '거의 안 감'],
    quizable: true,
    makeQuestion: (v) => `새벽 기도를 '${v}' 나가는 단원은 누구일까요?`,
  },
  {
    key: 'hobby',
    label: '나만의 취미 한 가지',
    type: 'text',
    placeholder: '예: 등산, 베이킹, 낚시',
    quizable: true,
    makeQuestion: (v) => `취미가 '${v}'인 단원은 누구일까요?`,
  },
  {
    key: 'favoriteSong',
    label: '가장 좋아하는 찬송가·성가 한 곡',
    type: 'text',
    placeholder: '예: 주 하나님 지으신 모든 세계',
    quizable: true,
    makeQuestion: (v) => `가장 좋아하는 성가가 '${v}'인 단원은 누구일까요?`,
  },
  {
    key: 'reason',
    label: '성가대에 들어온 계기 한 줄',
    type: 'text',
    placeholder: '예: 친구의 권유로 시작했어요',
    quizable: true,
    makeQuestion: (v) => `성가대에 들어온 계기가 "${v}" 인 단원은 누구일까요?`,
  },
]
