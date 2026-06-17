import { useState } from 'react'
import Button from './Button.jsx'

// 클립보드 복사 버튼 (인앱 브라우저 대비 fallback 포함)
export default function CopyButton({ text, children = '링크 복사', variant = 'primary' }) {
  const [done, setDone] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // clipboard API 가 막힌 환경(일부 인앱 브라우저) 대비
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.focus()
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        /* 무시 */
      }
      document.body.removeChild(ta)
    }
    setDone(true)
    setTimeout(() => setDone(false), 2000)
  }

  return (
    <Button variant={done ? 'success' : variant} onClick={copy}>
      {done ? '복사됐어요! ✓' : children}
    </Button>
  )
}
