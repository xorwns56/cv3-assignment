# architecture.md

`requirements.md`의 REQ/CON을 구현하는 구조. 구조 설명에는 줄 번호를 쓰지 않는다.

---

## 1. 기술스택

| 영역 | 선택 | 이유 |
|---|---|---|
| Front-End | **Vite + React + TypeScript** | CON-001. Vite는 설정이 적고 `npm run dev` 한 줄로 뜬다 |
| Back-End | **Express + TypeScript** (`tsx`로 실행) | CON-002. 라우트 3개 규모에 프레임워크 구조가 필요 없다 |
| 언어 | **TypeScript** | lb/hs 응답 형태가 다르고 `null`이 섞인다. 마스킹 처리 누락을 컴파일 시점에 잡는다 |
| 외부 호출 | Node 내장 `fetch` | Node 18+ 기본 제공. `Set-Cookie`를 헤더에서 직접 읽어야 하므로 저수준 접근이 편하다 |
| 서버 상태 | **TanStack Query (React Query)** | 폴링과 요청 수명 관리용. **캐시는 끈다** — 아래 §9 |
| 그 외 상태 | React `useState` | 토글 값 하나뿐이다. 전역 상태관리 라이브러리는 쓰지 않는다 |
| 스타일 | 순수 CSS 한 장 | CON-005 |

**쓰지 않는 것** — DB, 캐시 서버, 테스트 프레임워크, 라우터, 상태관리 라이브러리. 요구사항에 없다.

---

## 2. 왜 백엔드를 두는가

과제가 Node.js를 요구하기도 하지만, 프론트에서 외부 API를 직접 부를 수 없는 이유가 있다.

1. **자격증명** — 계정과 세션 쿠키가 브라우저로 내려가면 안 된다 (CON-008)
2. **CORS** — `live.ecomm-data.com`이 이 앱의 오리진을 허용한다는 보장이 없다
3. **응답 정규화** — lb/hs의 필드명이 다르고, 분류는 별도 API와 합쳐야 한다. 프론트가 알 이유가 없다

따라서 **백엔드가 프록시 겸 정규화 계층**이고, 프론트는 자체 API만 본다.

---

## 3. 디렉토리 구조

```
cv3_assignment/
├─ package.json               루트: workspaces(backend·frontend) + 통합 실행 스크립트
├─ .env                       계정 (커밋 금지)
├─ CLAUDE.md README.md AGENT_USAGE.md   규칙과 제출물만 루트에 둔다
├─ docs/                      requirements · architecture · TASKS
├─ references/                받은 원문과 외부 관찰 기록
├─ logs/ tools/ .claude/      스타터킷 (수정 금지)
│
├─ shared/
│  └─ types.ts                API 계약 타입. **타입 전용** — 패키지가 아니라 폴더다
│
├─ backend/
│  ├─ package.json  tsconfig.json
│  └─ src/
│     ├─ main.ts              부팅 — 포트 listen. 이 파일만 실행 부작용을 갖는다
│     ├─ app.ts               Express 앱 조립 — 미들웨어·라우터 등록
│     ├─ env.ts               .env 파싱, 계정 유무 판단
│     ├─ api/
│     │  └─ broadcastsRouter.ts   HTTP 경계 — 쿼리 검증, 상태 코드, 에러 응답
│     └─ labangba/            외부 서비스와 말하는 층. 외부 필드명을 아는 유일한 곳
│        ├─ http.ts           외부 POST 호출 하나 + Cookie 헤더 부착 + 에러 변환
│        ├─ session.ts        로그인, 쿠키 보관, 만료 시 재발급
│        ├─ categories.ts     home/gnb 조회 + cid → 최상위 분류명
│        ├─ broadcasts.ts     assignment/list 조회 → 상위 10건 → 계약 타입으로 정규화
│        └─ types.ts          외부 응답 타입 (여기 밖으로 나가지 않는다)
│
└─ frontend/
   ├─ package.json  tsconfig.json  index.html
   ├─ vite.config.ts          /api → localhost:PORT 프록시, @shared alias
   ├─ public/favicon.svg
   └─ src/
      ├─ main.tsx             React 부팅 + QueryClientProvider
      ├─ App.tsx              유형 토글 상태 보유, 훅과 화면 연결
      ├─ api/broadcasts.ts    백엔드 호출 (fetch)
      ├─ hooks/useBroadcasts.ts   useQuery 래핑 — 폴링 옵션, 네 상태 노출
      ├─ components/
      │  ├─ TypeToggle.tsx    유형 토글 UI
      │  └─ BroadcastTable.tsx  테이블 — 헤더 정의 + 상태별 본문 분기
      ├─ lib/format.ts        표시 포맷 순수 함수
      └─ index.css
```

`frontend/`는 `npm create vite@latest -- --template react-ts`로 받은 뒤 데모 콘텐츠(로고·카운터·예제 CSS)와 린터 설정을 걷어내고, tsconfig 세 개를 하나로 합쳤다. backend와 같은 모양을 유지한다.

### 구조를 이렇게 자른 이유

| 나눈 지점 | 이유 |
|---|---|
| `main.ts` / `app.ts` | 앱 조립과 실행을 섞으면 앱을 만드는 쪽에 포트·listen이 딸려 온다. 분리하면 `app.ts`는 부작용이 없다 |
| `api/` / `labangba/` | HTTP 경계와 외부 연동을 섞으면 외부 응답 형태가 라우터까지 새어 나온다. 외부 필드명(`hsshow_title`, `item_cnt` 등)은 `labangba/` 안에서 끝난다 |
| `labangba/http.ts` 단일화 | 세 개 API 모두 POST + 쿠키 부착이 같다. 호출부마다 헤더를 만들면 그게 중복이다 |
| `labangba/broadcasts.ts`가 정규화까지 | 조회와 정규화를 나누면 사이에 외부 타입만 옮기는 껍데기 층이 생긴다. lb/hs 필드 매핑은 외부 응답을 아는 곳에 둔다 |
| `App.tsx` / `BroadcastTable.tsx` | 상태별 화면을 `App`에서 갈라내면 **비어 있음·오류일 때도 헤더를 유지**해야 해서 헤더 마크업이 두 곳에 생긴다. 헤더는 테이블이 한 번만 그리고, `tbody`만 상태에 따라 갈린다 |
| `shared/` | 계약 타입을 양쪽이 각자 선언하면 필드가 바뀔 때 한쪽만 고쳐진다 |

**`shared/`를 패키지로 만들지 않는 이유** — `backend/tsconfig.json`과 `frontend/tsconfig.json`에 `@shared/*` path alias만 넣는다. `import type`은 컴파일 단계에서 지워지므로 Vite가 해석할 일이 없고 번들에도 들어가지 않는다. `package.json`과 workspace 등록은 얻는 것 없이 설정만 늘린다.

**한계** — 이것은 **컴파일 시점 규약이지 런타임 보장이 아니다.** 백엔드의 `res.json()`은 타입 검사를 받지만 프론트의 `await res.json()`은 단언이다. 두 선언이 갈라지는 것은 막지만, 실제 JSON이 타입과 어긋나는 것은 막지 못한다.

---

## 4. 모듈별 책임

### backend

| 모듈 | 책임 | 관련 |
|---|---|---|
| `main.ts` | 포트 바인딩과 실행. 이 파일만 부작용을 갖는다 | — |
| `app.ts` | Express 앱 조립 — 미들웨어와 라우터 등록 | — |
| `env.ts` | `.env`를 읽고 **계정이 있는지 없는지**를 알려준다 | REQ-007 · REQ-008 |
| `api/broadcastsRouter.ts` | `GET /api/broadcasts?type=lb\|hs`. 쿼리 검증, 실패 시 5xx + 에러 메시지 | REQ-010 |
| `labangba/http.ts` | 외부 POST 호출 하나로 통일. 보관 중인 쿠키를 `Cookie` 헤더에 붙이고, 실패를 내부 에러로 바꾼다 | REQ-007 |
| `labangba/session.ts` | 로그인 수행 → `Set-Cookie` 보관 → 쿠키 제공. 만료 감지 시 재로그인 | REQ-007 · REQ-008 |
| `labangba/categories.ts` | `gnb`의 `cats`에서 `pid`를 따라 최상위까지 올라가 분류명을 돌려준다 | REQ-004 |
| `labangba/broadcasts.ts` | `type`별 목록 조회 → **상위 10건** → 계약 타입으로 정규화 | REQ-002 · REQ-005 · REQ-009 |
| `labangba/types.ts` | 외부 응답 타입. 이 폴더 밖으로 나가지 않는다 | — |

### frontend

| 모듈 | 책임 | 관련 |
|---|---|---|
| `App.tsx` | 유형 토글 상태를 갖고, 훅 결과를 테이블에 넘긴다 | REQ-001 |
| `api/broadcasts.ts` | 자체 백엔드 호출. 비정상 응답을 예외로 바꾼다 | — |
| `hooks/useBroadcasts.ts` | `useQuery` 래핑. 유형별 조회 + **1분 폴링**, 네 상태를 노출 | REQ-010 · REQ-011 |
| `components/TypeToggle.tsx` | 유형 토글 UI | REQ-001 |
| `components/BroadcastTable.tsx` | 유형별 헤더 정의 + **상태별 `tbody` 분기** + 셀 렌더링 | REQ-003 · REQ-005 · REQ-010 |
| `lib/format.ts` | 날짜·금액·숫자·값 없는 셀 포맷. 순수 함수만 | REQ-009 · REQ-012 |

---

## 5. 데이터 흐름

```
브라우저
  │  GET /api/broadcasts?type=lb
  ▼
Express  routes/broadcasts.ts
  │
  ├─ session.ensure()        계정 있으면 로그인 → 쿠키 보관 (없으면 건너뜀)
  │
  ├─ categories.get()        POST /api/home/gnb        → cats
  └─ list.fetch(type)        POST /api/assignment/list → list, mask
        │
        └─ 상위 10건 정규화 (cid → 최상위 분류명)
  │
  ▼
{ type, masked, rows: [...] }
  │
  ▼
React  useBroadcasts → BroadcastTable   (60초마다 반복)
```

### 정규화 형태

lb/hs의 필드명 차이를 백엔드에서 흡수한다. 프론트는 유형별 필드 분기를 하지 않는다.

| 정규화 필드 | lb | hs |
|---|---|---|
| `title` | `title` | `hsshow_title` |
| `category` | `cid` → 최상위 분류명 | `cat.cat_name` |
| `startedAt` | `datetime_start` | `hsshow_datetime_start` |
| `viewership` | `visit_cnt` (헤더 `조회수`) | **항상 `null`** — 미제공 (헤더 `시청률`) |
| `salesCount` | `sales_cnt` | `sales_cnt` |
| `salesAmount` | `sales_amt` | `sales_amt` |
| `productCount` | `product_cnt` | `item_cnt` |

### `null`의 경로를 구분해서 내린다

지표가 `null`이 되는 이유가 여럿이고 **화면 표기가 다르다** (REQ-005 · REQ-009).
값만 내리면 프론트가 구분할 수 없으므로, 응답에 **`masked: boolean`** 을 함께 싣는다.
시청률이 미제공인지는 `type`으로 안다 — 홈쇼핑은 언제나 미제공이다.

| 경로 | 판단 | 표기 |
|---|---|---|
| 마스킹 | 응답 `masked === true` | `로그인` |
| 미제공 | 마스킹이 아닌데 홈쇼핑 시청률이다 | `준비중` |
| 그 밖 | 나머지 `null` | `-` |

컬럼 헤더도 유형에 따라 바뀐다 — lb `조회수`, hs `시청률` (REQ-003).

---

## 6. 세션 처리 (REQ-007 · REQ-008)

- 쿠키는 **서버 메모리**에만 둔다. 파일·DB에 쓰지 않는다
- `.env`에 계정이 없으면 로그인을 시도하지 않고 비로그인으로 조회한다 → 응답 `mask: true`
- 로그인 실패도 같은 경로로 떨어뜨린다. **요청 전체를 실패시키지 않는다** (REQ-008).
  실패는 두 모양으로 온다 — HTTP 401, 그리고 HTTP 200 + `result !== 1` (OBS-003)
- 쿠키를 실어 보냈는데도 `mask: true`면 세션 만료로 보고 **1회 재로그인 후 재시도**.
  쿠키가 없었다면 재시도해도 같으므로 그대로 내려보낸다

### 잠긴 세션은 `sess_id`로 푼다

이 서비스는 **동시 세션을 하나만 허용하고, 늦게 로그인하는 쪽을 거부한다** (OBS-003).
서버를 끄면 세션이 서비스 쪽에 남아 다음 로그인이 `result: 5`로 막힌다.

이때 응답의 **`old_sess[].sess_id`를 `sign_in` 페이로드에 실어 1회 재로그인한다.**
기존 세션이 끊기고 새 세션이 발급된다.

**종료할 때 반납하지 않는다.** 반납은 `SIGKILL`·크래시에서 실행되지 않아 애초에 믿을 수 없고,
잠겨도 위 방법으로 스스로 풀린다. 종료 처리를 두면 믿을 수 없는 경로가 하나 더 늘 뿐이다.

> **부작용** — 이 재로그인은 끊는 세션이 누구 것인지 가리지 않는다.
> 사용자가 브라우저로 보던 세션도 끊긴다. 백엔드가 유일한 사용자라는 전제에서만 성립한다.

---

## 7. 캐싱 (REQ-006)

**방송 목록도 분류(`cats`)도 캐시하지 않는다.** 요청마다 새로 조회한다.

분류를 캐시하면 분류 코드가 추가·변경됐을 때 화면이 실제 서비스와 어긋난다.
과제 규모에서 TTL 관리 비용이 이득보다 크다.

예외는 **세션 쿠키뿐**이다. 서버 메모리에 두고 만료 시 재발급한다 — 매 요청 로그인은 불필요한 부하다.

---

## 8. 실행 방식

- npm workspaces로 `backend` · `frontend`를 묶고, 루트에서 **`npm install` → `npm run dev`** 한 번에 뜨게 한다 (CON-009). `shared/`는 패키지가 아니므로 workspace에 넣지 않는다
- 두 프로세스 동시 실행은 `concurrently` 사용. 실행 편의를 위한 devDependency이며 앱 코드에 들어가지 않는다
- Vite dev server가 `/api`를 Express로 프록시한다. 프론트는 상대 경로만 쓴다
- 포트는 `.env`로 조정 가능하게 두되 기본값을 코드에 둔다 (Express `4000`, Vite `5173`)

---

## 9. React Query

**캐시 때문에 쓰는 것이 아니다.** REQ-006이 캐시를 금지하므로 캐시는 꺼둔다.
쓰는 이유는 셋뿐이다 — 선언 하나로 끝나는 폴링, 재조회 실패 시 직전 데이터 유지, 창 포커스 복귀 시 즉시 갱신.

`queryKey: ['broadcasts', type]`로 유형이 바뀌면 키가 바뀌므로, 늦게 도착한 이전 유형의 응답이 현재 화면을 덮어쓰지 않는다. (직접 짜도 `let alive = true` 정리 패턴 3줄로 되는 부분이다. 이것만으로 도입할 이유는 되지 않는다.)

| 옵션 | 값 | 이유 |
|---|---|---|
| `refetchInterval` | `60_000` | REQ-011 |
| `staleTime` | `0` | 화면 값은 항상 현재 값 (REQ-006) |
| `gcTime` | `0` | 캐시를 남기면 유형을 되돌렸을 때 **1분 전 값이 잠깐 보인다**. REQ-006 위반 |
| `retry` | `1` | 기본 3회는 오류 상태(REQ-010 ④)가 너무 늦게 뜬다 |
| `refetchOnWindowFocus` | 기본값(`true`) 유지 | 탭으로 돌아왔을 때 즉시 현재 값이 된다 |

### 네 상태 매핑 (REQ-010)

**받아 둔 목록이 있으면 그것이 우선이다.** 순서대로 본다.

| 순서 | 상태 | 판단 |
|---|---|---|
| 1 | 비어 있음 | `data`가 있고 `data.rows.length === 0` |
| 2 | 정상 | `data`가 있고 행이 있다 |
| 3 | 오류 | `data`가 없고 `isError` |
| 4 | 로딩 | 그 외 (`isPending`) |

`data`를 먼저 보는 이유 — 재조회가 실패하면 React Query는 **직전 데이터를 유지한 채 `isError`도 켠다.**
`isError`를 먼저 보면 폴링이 한 번 실패할 때마다 멀쩡한 목록이 오류 화면으로 바뀐다 (REQ-010 ④).

---

## 10. 미확정

없음.
