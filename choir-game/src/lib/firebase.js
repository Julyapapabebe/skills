// ───────────────────────────────────────────────────────────
// Firebase 초기화 (Realtime Database 전용)
//
// 환경변수(VITE_FIREBASE_*)가 채워져 있으면 실제 Firebase에 연결하고,
// 비어 있으면 null 을 반환한다 → 이 경우 db.js 가 "로컬 데모 모드"로
// 동작한다. (호스팅은 Netlify, DB는 Firebase 로 분리 — 11~12장 참고)
// ───────────────────────────────────────────────────────────
import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

// import.meta.env 은 Vite 빌드/개발 환경에서만 채워진다.
// (테스트용 순수 Node 실행 등에서는 비어 있어 데모 모드로 떨어진다.)
const env = import.meta.env || {}

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
}

// Realtime Database URL 이 있어야 실시간 동기화가 가능하다.
export const isFirebaseConfigured = Boolean(config.databaseURL)

let database = null
if (isFirebaseConfigured) {
  const app = initializeApp(config)
  database = getDatabase(app)
}

export const firebaseDb = database
