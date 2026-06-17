// ───────────────────────────────────────────────────────────
// 통합 데이터 계층 (Realtime DB 추상화)
//
// 실제 Firebase 가 설정돼 있으면 Firebase Realtime Database 를 쓰고,
// 설정이 없으면 같은 API 를 흉내 내는 "로컬 데모 모드"(브라우저 안의
// 가짜 DB)로 동작한다. 덕분에 Firebase 키 없이도 한 대의 PC에서
// 여러 탭을 띄워 게임 흐름을 그대로 시험해 볼 수 있다.
//
// 노출 API (Firebase 모듈 API 와 거의 1:1):
//   db.isMock            : 데모 모드 여부 (boolean)
//   db.now()             : 타임스탬프로 저장할 값
//   db.subscribe(p, cb)  : 경로 p 구독 → unsubscribe 함수 반환
//   db.get(p)            : Promise<value>
//   db.set(p, v)         : Promise
//   db.update(p, obj)    : Promise (obj 의 key 는 상대 경로, '/' 포함 가능)
//   db.push(p, v)        : Promise<key>
//   db.remove(p)         : Promise
// ───────────────────────────────────────────────────────────
import {
  ref,
  onValue,
  get as fbGet,
  set as fbSet,
  update as fbUpdate,
  push as fbPush,
  remove as fbRemove,
  serverTimestamp,
} from 'firebase/database'
import { firebaseDb, isFirebaseConfigured } from './firebase.js'

// ── 실제 Firebase 구현 ───────────────────────────────────────
function firebaseImpl(database) {
  return {
    isMock: false,
    now: () => serverTimestamp(),
    subscribe(path, cb) {
      const unsub = onValue(ref(database, path), (snap) => cb(snap.val()))
      return unsub
    },
    async get(path) {
      const snap = await fbGet(ref(database, path))
      return snap.val()
    },
    set(path, value) {
      return fbSet(ref(database, path), value)
    },
    update(path, updates) {
      return fbUpdate(ref(database, path), updates)
    },
    async push(path, value) {
      const r = fbPush(ref(database, path))
      await fbSet(r, value)
      return r.key
    },
    remove(path) {
      return fbRemove(ref(database, path))
    },
  }
}

// ── 로컬 데모(mock) 구현 ─────────────────────────────────────
function mockImpl() {
  const STORE_KEY = 'choir-mock-db-v1'
  const CHANNEL = 'choir-mock-db'

  let tree = load()
  const listeners = new Set() // { path, cb, last }
  const channel =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL) : null

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
    } catch {
      return {}
    }
  }

  function clone(v) {
    return v === undefined ? null : JSON.parse(JSON.stringify(v))
  }

  function segments(path) {
    return String(path).split('/').filter(Boolean)
  }

  function readAt(path) {
    let node = tree
    for (const seg of segments(path)) {
      if (node == null || typeof node !== 'object') return null
      node = node[seg]
    }
    return node === undefined ? null : node
  }

  function writeAt(path, value) {
    const segs = segments(path)
    if (segs.length === 0) {
      tree = value && typeof value === 'object' ? value : {}
      return
    }
    let node = tree
    for (let i = 0; i < segs.length - 1; i++) {
      const seg = segs[i]
      if (node[seg] == null || typeof node[seg] !== 'object') node[seg] = {}
      node = node[seg]
    }
    const leaf = segs[segs.length - 1]
    if (value === null || value === undefined) delete node[leaf]
    else node[leaf] = value
  }

  function persistAndNotify() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(tree))
    } catch {
      /* 저장 한도 초과 등은 무시 (게임 데이터는 작다) */
    }
    if (channel) channel.postMessage({ t: Date.now() })
    notify()
  }

  function notify() {
    for (const l of listeners) {
      const value = readAt(l.path)
      const json = JSON.stringify(value)
      if (json !== l.last) {
        l.last = json
        l.cb(clone(value))
      }
    }
  }

  // 다른 탭의 변경 사항 반영
  function reloadFromStorage() {
    tree = load()
    notify()
  }
  if (channel) channel.onmessage = reloadFromStorage
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === STORE_KEY) reloadFromStorage()
    })
  }

  function genKey() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
  }

  return {
    isMock: true,
    now: () => Date.now(),
    subscribe(path, cb) {
      const l = { path, cb, last: undefined }
      listeners.add(l)
      // 구독 즉시 현재 값 1회 전달
      l.last = JSON.stringify(readAt(path))
      cb(clone(readAt(path)))
      return () => listeners.delete(l)
    },
    get(path) {
      return Promise.resolve(clone(readAt(path)))
    },
    set(path, value) {
      writeAt(path, clone(value))
      persistAndNotify()
      return Promise.resolve()
    },
    update(path, updates) {
      for (const [k, v] of Object.entries(updates)) {
        writeAt(`${path}/${k}`, clone(v))
      }
      persistAndNotify()
      return Promise.resolve()
    },
    push(path, value) {
      const key = genKey()
      writeAt(`${path}/${key}`, clone(value))
      persistAndNotify()
      return Promise.resolve(key)
    },
    remove(path) {
      writeAt(path, null)
      persistAndNotify()
      return Promise.resolve()
    },
  }
}

export const db =
  isFirebaseConfigured && firebaseDb ? firebaseImpl(firebaseDb) : mockImpl()

export const isMock = db.isMock
