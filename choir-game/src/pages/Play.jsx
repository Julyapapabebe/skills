import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Screen, { ScreenHeader } from '../components/Screen.jsx'
import PlayerBar from '../components/PlayerBar.jsx'
import Waiting from '../components/Waiting.jsx'
import Scoreboard from '../components/Scoreboard.jsx'
import JoinForm from '../play/JoinForm.jsx'
import ProfileForm from '../play/ProfileForm.jsx'
import Mode1Player from '../play/Mode1Player.jsx'
import Mode2Player from '../play/Mode2Player.jsx'
import { useRoomState } from '../lib/useRoomState.js'
import { STATUS } from '../config.js'
import {
  getPlayerSession,
  savePlayerSession,
  clearPlayerSession,
} from '../lib/session.js'

export default function Play() {
  const [params] = useSearchParams()
  const urlRoom = (params.get('room') || '').trim()

  const [code, setCode] = useState(urlRoom)
  const [session, setSession] = useState(() =>
    urlRoom ? getPlayerSession(urlRoom) : null,
  )

  const { room, loading } = useRoomState(code)

  // 코드가 정해지면 저장된 세션 불러오기 (새로고침 복귀)
  useEffect(() => {
    if (code) setSession(getPlayerSession(code))
  }, [code])

  // 세션의 playerId 가 더 이상 방에 없으면(진행자가 새 방 생성 등) 초기화
  useEffect(() => {
    if (
      !loading &&
      room &&
      session &&
      !(room.players && room.players[session.playerId])
    ) {
      clearPlayerSession(code)
      setSession(null)
    }
  }, [loading, room, session, code])

  const onJoined = (joinCode, playerId, name) => {
    savePlayerSession(joinCode, { playerId, name })
    setCode(joinCode)
    setSession({ playerId, name })
  }

  // 아직 입장 전 → 입장 폼
  if (!code || !session) {
    return (
      <JoinForm
        initialCode={code}
        fixedCode={Boolean(urlRoom)}
        onJoined={onJoined}
      />
    )
  }

  if (loading) {
    return (
      <Screen>
        <Waiting title="불러오는 중..." message="잠시만 기다려 주세요." />
      </Screen>
    )
  }

  // 방이 사라졌을 때 → 코드 수정 가능한 입장 폼
  if (!room) {
    return (
      <JoinForm
        initialCode={code}
        fixedCode={false}
        error="방을 찾을 수 없어요. 방 코드를 다시 확인해 주세요."
        onJoined={onJoined}
      />
    )
  }

  const me = room.players?.[session.playerId] || {}
  const name = me.name || session.name
  const score = me.score || 0
  const playerId = session.playerId

  switch (room.status) {
    case STATUS.MODE1_COLLECT:
      return (
        <ProfileForm
          code={code}
          playerId={playerId}
          name={name}
          score={score}
          existingProfile={me.profile || null}
        />
      )

    case STATUS.MODE1_QUIZ:
      return (
        <Mode1Player
          room={room}
          code={code}
          playerId={playerId}
          name={name}
          score={score}
        />
      )

    case STATUS.MODE2:
      return (
        <Mode2Player
          room={room}
          code={code}
          playerId={playerId}
          name={name}
          score={score}
        />
      )

    case STATUS.FINISHED:
      return (
        <Screen>
          <PlayerBar name={name} score={score} />
          <ScreenHeader emoji="🏆" title="최종 점수판" subtitle="모두 수고하셨습니다!" />
          <Scoreboard players={room.players} highlightId={playerId} />
        </Screen>
      )

    case STATUS.WAITING:
    default:
      return (
        <Screen>
          <PlayerBar name={name} score={score} />
          <ScreenHeader emoji="🎉" title="입장 완료!" />
          <Waiting
            title="진행자를 기다리는 중..."
            message="진행자가 곧 게임을 시작합니다. 화면을 그대로 두고 기다려 주세요."
          />
        </Screen>
      )
  }
}
