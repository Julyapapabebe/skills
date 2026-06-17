# 🎵 성가대 한마음 게임

성가대 단합대회에서 단원들이 **각자 스마트폰으로 동시에 참여**하는 실시간 멀티플레이어 웹 게임입니다.
앱 설치 없이 **카카오톡 링크**만으로 즉시 참여하고, 진행자가 단계를 넘기면 모든 참가자 화면이 자동으로 전환됩니다.

- **참여 인원**: 10~20명 (중장년층 친화 UX)
- **두 가지 모드**
  - **모드 1 — 우리 성가대를 맞혀봐요**: 미리 입력한 자기소개로 "이 정보의 주인공은 누구일까요?" 4지선다 퀴즈
  - **모드 2 — 이심전심**: "다수가 무엇을 골랐을지" 예측해서 마음을 맞히는 화합형 게임

---

## 🧰 기술 스택

| 영역 | 선택 |
|------|------|
| 프론트엔드 | React + Vite |
| 스타일 | Tailwind CSS |
| 실시간 DB | Firebase Realtime Database |
| 호스팅 | Netlify (정적 사이트) |
| 라우팅 | React Router |

> **호스팅과 데이터베이스는 분리**되어 있습니다. 정적 사이트는 **Netlify**가 서빙하고, 실시간 동기화는 **Firebase Realtime Database**가 담당합니다. Firebase에서는 **Realtime Database만** 사용하세요(Firebase Hosting 불필요).

---

## 🚀 빠른 시작 (로컬 개발)

```bash
npm install
npm run dev       # http://localhost:5173
```

> **데모 모드**: `.env`에 Firebase 값을 채우지 않으면 자동으로 "로컬 데모 모드"로 동작합니다.
> 같은 브라우저의 **여러 탭끼리** 실시간 동기화되므로(브라우저 내 가짜 DB), 한 대의 PC에서
> 진행자 탭 1개 + 참가자 탭 여러 개를 띄워 전체 흐름을 바로 시험해 볼 수 있습니다.
> **실제 여러 휴대폰**으로 함께 하려면 아래 Firebase 설정이 필요합니다.

### 명령어

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기 |
| `node test/logic.test.mjs` | 게임 로직 통합 테스트 (브라우저 불필요) |

---

## 🔥 Firebase 설정 (진행자가 1회 준비) — 데이터베이스 전용

1. [Firebase 콘솔](https://console.firebase.google.com)에서 새 프로젝트 생성 (애널리틱스는 꺼도 됨)
2. 빌드 → **Realtime Database** 생성 → **"테스트 모드로 시작"**
3. 프로젝트 설정(⚙️) → "웹 앱 추가(`</>`)" → SDK 설정값 복사
4. 프로젝트 루트에 `.env` 파일을 만들고 값 입력 (`.env.example` 참고):

   ```bash
   cp .env.example .env
   # 편집기로 .env 를 열어 VITE_FIREBASE_* 값 채우기
   ```

5. 보안 규칙은 단기 행사용으로 단순하게 ([`database.rules.json`](./database.rules.json) 참고):

   ```json
   {
     "rules": {
       "rooms": { "$roomCode": { ".read": true, ".write": true } }
     }
   }
   ```

> ⚠️ 위 규칙은 누구나 읽고 쓸 수 있는 **임시 행사용**입니다. 민감 정보를 넣지 말고,
> **행사 종료 후 데이터베이스를 비활성화**하거나 규칙을 잠그세요.

---

## ☁️ Netlify 배포

1. GitHub 저장소를 Netlify에 연결 (또는 `dist/` 드래그&드롭 / `netlify deploy --prod`)
   - 빌드 명령: `npm run build` · 게시 디렉터리: `dist`
   - [`netlify.toml`](./netlify.toml)에 이미 설정돼 있습니다.
2. **환경변수 등록**: Netlify 사이트 설정 → Environment variables 에 `.env`의 `VITE_FIREBASE_*` 값들을 동일하게 등록 → **재배포**
   (Vite는 빌드 시점에 환경변수를 주입하므로 등록 후 다시 빌드해야 반영됩니다.)
3. **SPA 라우팅**: [`public/_redirects`](./public/_redirects)의 `/* /index.html 200` 으로 새로고침/직접 접속 404를 방지합니다.
4. **사이트 이름 정리**: 사이트 설정에서 `choir-game.netlify.app` 처럼 알아보기 쉬운 주소로 변경하면 카톡 링크가 깔끔해집니다.

---

## 📱 당일 운영 (카카오톡)

1. 진행자가 앱에서 **[진행자로 시작]** → 방 코드(예: `4821`)와 **참가용 링크** 자동 생성
   - 링크 형식: `https://<사이트주소>/?room=4821`
2. 진행자가 그 링크를 **성가대 단톡방에 붙여넣기**
3. 단원들은 링크 탭 → **이름만 입력** → 즉시 참여 (방 코드 입력 불필요)
4. 진행자가 단계 버튼으로 진행:
   `모드1 시작` → (정보 수집) → `퀴즈 시작` → `정답 공개`/`다음 문제` → `모드2 시작` → `다수 예측 단계로`/`결과 공개` → `최종 점수판 🏆`

**팁**
- 각자 휴대폰 데이터(LTE/5G)로 접속하면 현장 WiFi 없이도 동작합니다.
- 카톡 인앱 브라우저에서 멈추면 우측 상단 메뉴 → **다른 브라우저로 열기(크롬/사파리)**.
- 새로고침하거나 접속이 끊겨도 **같은 이름**으로 다시 들어오면 점수와 함께 복귀합니다.

---

## 🗂️ 프로젝트 구조

```
choir-game/
├─ index.html
├─ netlify.toml              # Netlify 빌드 + SPA 리다이렉트
├─ database.rules.json       # Firebase RTDB 보안 규칙(행사용)
├─ public/_redirects         # SPA 폴백
├─ .env.example              # Firebase 환경변수 템플릿
├─ test/logic.test.mjs       # 게임 로직 통합 테스트
└─ src/
   ├─ main.jsx / App.jsx     # 진입점 + 라우팅(/  /host  /play)
   ├─ index.css              # 중장년 친화 기본 스타일(큰 글씨/버튼)
   ├─ config.js              # 점수·상태·단계 상수
   ├─ data/                  # 프로필 질문 / 모드2 질문 세트
   ├─ lib/
   │  ├─ firebase.js         # Firebase 초기화(미설정 시 null)
   │  ├─ db.js               # 통합 DB(실 Firebase ↔ 데모 mock)
   │  ├─ room.js             # 도메인 로직(입장·문제생성·채점)
   │  ├─ session.js          # 새로고침/재접속 복귀
   │  └─ useRoomState.js     # 방 실시간 구독 훅
   ├─ components/            # 공통 UI(버튼·점수판·막대그래프 등)
   ├─ host/                  # 진행자 화면(대기실·모드1·모드2)
   ├─ play/                  # 참가자 화면(입장·프로필·퀴즈)
   └─ pages/                 # Home / Host / Play
```

---

## 🧩 데이터 모델 (Firebase Realtime Database)

```
rooms/{roomCode}/
  status: waiting | mode1_collect | mode1_quiz | mode2 | finished
  hostId, createdAt
  players/{playerId}/ { name, joinedAt, score, profile{…} }
  mode1/ { currentQuestionIndex, questions[ { questionText, options[pid…], correctPlayerId, revealed, answers{pid:pid} } ] }
  mode2/ { currentQuestionIndex, questions[ { questionText, options[…], phase, myVotes{pid:opt}, predictions{pid:opt}, majorityAnswer } ] }
```

실시간 동기화의 핵심은 `status` / `currentQuestionIndex` / `phase` 입니다.
진행자가 이 값을 바꾸면 모든 참가자 화면이 `onValue` 구독을 통해 자동 전환됩니다.

---

## ♿ 중장년층 UX 원칙

- 기본 글씨 18px↑, 질문·버튼 22~24px
- 모든 버튼 높이 최소 56px, 넉넉한 터치 간격
- 밝은 배경 + 진한 글씨(높은 대비)
- 한 화면에 하나의 행동만, 진행 상태 항상 표시("3번 문제 / 총 8문제")
- 평이한 오류 문구, 제출 후에도 정답 공개 전까지 변경 가능
