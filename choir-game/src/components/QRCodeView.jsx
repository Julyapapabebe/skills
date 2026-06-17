import { useEffect, useState } from 'react'

// 입장 링크 QR 코드. qrcode 라이브러리를 지연 로딩(lazy import)해서
// 참가자 화면 번들에는 포함되지 않게 한다. (TV/빔프로젝터용 — 선택)
export default function QRCodeView({ text, size = 220 }) {
  const [src, setSrc] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setSrc(null)
    setFailed(false)
    import('qrcode')
      .then((mod) => (mod.default || mod).toDataURL(text, { width: size, margin: 1 }))
      .then((url) => {
        if (active) setSrc(url)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [text, size])

  if (failed) {
    return <p className="text-lg text-slate-500">QR 코드를 만들 수 없어요. 링크를 공유해 주세요.</p>
  }
  if (!src) {
    return <p className="text-lg text-slate-400">QR 코드 만드는 중...</p>
  }
  return (
    <img
      src={src}
      width={size}
      height={size}
      alt="입장 QR 코드"
      className="rounded-xl ring-1 ring-slate-200"
    />
  )
}
