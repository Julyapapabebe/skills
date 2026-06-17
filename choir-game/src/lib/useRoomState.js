import { useEffect, useState } from 'react'
import { db } from './db.js'

// ───────────────────────────────────────────────────────────
// 방 전체 상태를 실시간 구독하는 훅.
//
// 진행자가 status / currentQuestionIndex / phase 등을 바꾸면
// 이 훅을 쓰는 모든 화면이 자동으로 다시 렌더링된다.
//
//   const { room, loading } = useRoomState('4821')
//   room === null  → 아직 없거나(로딩 중) 존재하지 않는 방
// ───────────────────────────────────────────────────────────
export function useRoomState(code) {
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!code) {
      setRoom(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const unsub = db.subscribe(`rooms/${code}`, (value) => {
      setRoom(value)
      setLoading(false)
    })
    return unsub
  }, [code])

  return { room, loading }
}
