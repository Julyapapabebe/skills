import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Host from './pages/Host.jsx'
import Play from './pages/Play.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/host" element={<Host />} />
      <Route path="/play" element={<Play />} />
      {/* 알 수 없는 경로는 시작 화면으로 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
