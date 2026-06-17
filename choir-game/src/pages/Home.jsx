import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Screen from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import DemoBanner from '../components/DemoBanner.jsx'

export default function Home() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const room = params.get('room')

  // 카톡 링크(`/?room=4821`)로 들어오면 곧장 참가자 입장 화면으로 보낸다.
  useEffect(() => {
    if (room) {
      navigate(`/play?room=${encodeURIComponent(room)}`, { replace: true })
    }
  }, [room, navigate])

  if (room) return null // 리다이렉트 중 깜빡임 방지

  return (
    <Screen>
      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-10 text-center">
          <div className="text-6xl">🎵</div>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900">
            성가대 한마음 게임
          </h1>
          <p className="mt-3 text-xl text-slate-600">
            함께 웃고 마음을 맞혀 봐요
          </p>
        </div>

        <DemoBanner />

        <div className="space-y-4">
          <Button onClick={() => navigate('/play')}>참가자로 입장</Button>
          <Button variant="secondary" onClick={() => navigate('/host')}>
            진행자로 시작
          </Button>
        </div>

        <p className="mt-8 text-center text-base text-slate-500">
          진행자 1명이 방을 만들고, 단원들은
          <br />
          카카오톡으로 받은 링크로 입장하세요.
        </p>
      </div>
    </Screen>
  )
}
