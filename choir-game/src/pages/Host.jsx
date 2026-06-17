import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen, { ScreenHeader } from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import Waiting from '../components/Waiting.jsx'
import Scoreboard from '../components/Scoreboard.jsx'
import HostLobby from '../host/HostLobby.jsx'
import HostMode1 from '../host/HostMode1.jsx'
import HostMode2 from '../host/HostMode2.jsx'
import { useRoomState } from '../lib/useRoomState.js'
import { STATUS } from '../config.js'
import { createRoom, getRoom } from '../lib/room.js'
import {
  getOrCreateHostId,
  getHostSession,
  saveHostSession,
} from '../lib/session.js'

export default function Host() {
  const navigate = useNavigate()
  const hostId = useMemo(() => getOrCreateHostId(), [])
  const [code, setCode] = useState(null)
  const [initializing, setInitializing] = useState(true)

  // 마운트 시: 이전에 만든 방이 살아 있으면 복귀, 아니면 새로 생성
  useEffect(() => {
    let active = true
    async function init() {
      const saved = getHostSession()
      if (saved?.code && saved.hostId === hostId) {
        const r = await getRoom(saved.code)
        if (active && r) {
          setCode(saved.code)
          setInitializing(false)
          return
        }
      }
      const newCode = await createRoom(hostId)
      saveHostSession({ code: newCode, hostId })
      if (active) {
        setCode(newCode)
        setInitializing(false)
      }
    }
    init()
    return () => {
      active = false
    }
  }, [hostId])

  const { room, loading } = useRoomState(code)

  const makeNewRoom = async () => {
    setInitializing(true)
    const newCode = await createRoom(hostId)
    saveHostSession({ code: newCode, hostId })
    setCode(newCode)
    setInitializing(false)
  }

  if (initializing || !code || loading || !room) {
    return (
      <Screen>
        <Waiting title="방을 준비하는 중..." message="잠시만 기다려 주세요." />
      </Screen>
    )
  }

  switch (room.status) {
    case STATUS.MODE1_COLLECT:
    case STATUS.MODE1_QUIZ:
      return <HostMode1 code={code} room={room} />

    case STATUS.MODE2:
      return <HostMode2 code={code} room={room} />

    case STATUS.FINISHED:
      return (
        <Screen wide>
          <ScreenHeader emoji="🏆" title="최종 점수판" subtitle="모두 수고하셨습니다!" />
          <Scoreboard players={room.players} />
          <div className="mt-6 space-y-3 pb-4">
            <Button onClick={makeNewRoom}>새 게임 시작 (새 방)</Button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-touch w-full text-lg font-semibold text-slate-500"
            >
              처음으로
            </button>
          </div>
        </Screen>
      )

    case STATUS.WAITING:
    default:
      return <HostLobby code={code} room={room} onNewRoom={makeNewRoom} />
  }
}
