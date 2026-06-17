// ───────────────────────────────────────────────────────────
// 세션 저장 (새로고침/재접속 대비)
//
// 참가자: 방마다 { playerId, name } 을 저장해 두고, 새로고침해도
//         같은 사람으로 자동 복귀한다.
// 진행자: 마지막으로 만든 방 코드와 hostId 를 저장해 둔다.
// ───────────────────────────────────────────────────────────

const playerKey = (code) => `choir-player-${code}`
const HOST_KEY = 'choir-host'
const HOST_ID_KEY = 'choir-host-id'

// ── 참가자 ──
export function savePlayerSession(code, session) {
  try {
    localStorage.setItem(playerKey(code), JSON.stringify(session))
  } catch {
    /* 무시 */
  }
}

export function getPlayerSession(code) {
  try {
    const raw = localStorage.getItem(playerKey(code))
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearPlayerSession(code) {
  try {
    localStorage.removeItem(playerKey(code))
  } catch {
    /* 무시 */
  }
}

// ── 진행자 ──
export function saveHostSession(session) {
  try {
    localStorage.setItem(HOST_KEY, JSON.stringify(session))
  } catch {
    /* 무시 */
  }
}

export function getHostSession() {
  try {
    const raw = localStorage.getItem(HOST_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearHostSession() {
  try {
    localStorage.removeItem(HOST_KEY)
  } catch {
    /* 무시 */
  }
}

// 이 기기의 고정 hostId (한 번 만들어 재사용)
export function getOrCreateHostId() {
  try {
    let id = localStorage.getItem(HOST_ID_KEY)
    if (!id) {
      id = `host-${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(HOST_ID_KEY, id)
    }
    return id
  } catch {
    return `host-${Math.random().toString(36).slice(2, 10)}`
  }
}
