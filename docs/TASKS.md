# TASKS.md

상태: `TODO` · `IN_PROGRESS` · `DONE` · `BLOCKED`

> **검증** — 에이전트가 직접 실행해 완료조건을 확인한다. 실제 API 호출도 가능하다 (CON-012).
> 다만 **계정·쿠키 값은 출력·문서·커밋 어디에도 남기지 않는다.** 확인 전에는 커밋하지 않는다.

| ID | 작업 | 상태 | 관련 |
|---|---|---|---|
| TASK-001 | 프로젝트 골격과 실행 스크립트 | DONE | (초기 설정) |
| TASK-002 | 라이브 방송 목록을 테이블에 표시 | DONE | REQ-002 · REQ-003 · REQ-006 |
| TASK-003 | 표시 포맷과 값 없는 셀 표기 | TODO | REQ-009 · REQ-012 |
| TASK-004 | 분류 코드를 최상위 분류명으로 변환 | TODO | REQ-004 |
| TASK-005 | 유형 토글과 홈쇼핑 목록 | TODO | REQ-001 · REQ-003 · REQ-005 |
| TASK-006 | 테이블 네 상태 처리 | TODO | REQ-010 |
| TASK-007 | 로그인 세션으로 마스킹 해제 | TODO | REQ-007 · REQ-008 |
| TASK-008 | 1분 주기 자동 갱신 | TODO | REQ-011 |
| TASK-009 | README와 AGENT_USAGE 작성 | TODO | CON-009 · CON-011 |

---

## TASK-001. 프로젝트 골격과 실행 스크립트

- **상태**: DONE
- **관련**: 없음 — **초기 설정 예외** (CLAUDE.md §2). 이후 모든 TASK의 전제
- **범위**: 루트 npm workspaces(`backend` · `frontend`), Express + tsx, Vite + React + React Query, `shared/` path alias, `concurrently` 통합 실행, Vite `/api` 프록시

**완료조건**

1. 루트에서 `npm install` → `npm run dev`로 Express와 Vite가 **동시에** 뜬다
2. Express에 `GET /api/health`가 있고, 브라우저에서 Vite 주소로 접속해 `/api/health`가 프록시를 타고 응답한다
3. `shared/types.ts`에 API 계약 타입이 있고, backend·frontend 양쪽 tsconfig에 `@shared/*` alias가 걸려 `npm run typecheck`가 통과한다
4. `.env`가 없어도 서버가 죽지 않는다
5. `.gitignore`에 `node_modules`와 `.env`가 있고 `logs/`는 없다 (CON-010)

> **메모** — 전부 확인함.
> - `frontend/`는 `npm create vite@latest -- --template react-ts`로 받고 데모 콘텐츠·oxlint·분할 tsconfig를 정리
> - Node v24.14.0 / npm 11.9.0, TypeScript `~6.0.2`로 두 워크스페이스 통일
> - `.env` 로딩은 Node의 `--env-file` 대신 `dotenv` 사용 — 채점 환경의 Node 버전에 덜 의존한다
> - `@shared` alias는 임시 파일로 양쪽 typecheck를 통과시켜 실제 해석되는 것까지 확인

---

## TASK-002. 라이브 방송 목록을 테이블에 표시

- **상태**: DONE
- **관련**: REQ-002 · REQ-003 · REQ-006
- **범위**: `labangba/http.ts` · `labangba/broadcasts.ts` · `api/broadcastsRouter.ts` · 프론트 조회와 테이블. **비로그인 기준.** 포맷·분류명·토글은 이후 TASK

**완료조건**

1. `GET /api/broadcasts?type=lb`가 상위 **10건**과 `masked` 플래그를 담은 JSON을 돌려준다
2. 화면에 7개 컬럼 헤더와 10개 행이 보인다
3. 값은 가공 없이 원본 그대로 보인다 (분류는 `cid` 숫자, 시간·금액은 응답 값 그대로)
4. 새로고침할 때마다 외부 API를 다시 부른다 — 서버가 응답을 캐시하지 않는다

> **메모** — 전부 확인함 (실제 응답은 OBS-002).
> - 외부 `list`가 **15건**으로 내려온다. 상위 10건을 잘라야 REQ-002를 만족한다
> - `datetime_start`가 ISO가 아니라 `YYMMDDHHmm`이다(예: `2608100602`). **원본 문자열 그대로** 내려보낸다 — Date로 바꾸면 서버·브라우저 시간대에 따라 시각이 밀린다. 자리를 끊어 읽는 일은 TASK-003의 `lib/format.ts`가 한다
> - 행 키는 명세에 없던 `objectID`를 쓴다. 10건 모두 고유함을 확인
> - 응답에 `Cache-Control: no-store`를 붙였다 (REQ-006)

---

## TASK-003. 표시 포맷과 값 없는 셀 표기

- **상태**: TODO
- **관련**: REQ-009 · REQ-012
- **범위**: `frontend/src/lib/format.ts` 순수 함수와 테이블 적용

**완료조건**

1. 방송시간이 `YY.MM.DD (요일) HH:mm`으로 보인다
2. 매출액이 억/만/원으로 환산되고, 소수점 둘째 자리 반올림 + 불필요한 `0` 제거 + 천 단위 콤마가 적용된다 (`1.5억원`, `1,234만원`, `9,500원`)
3. 조회수·판매량·상품수에 천 단위 콤마가 붙고 단위 접미사가 없다
4. 마스킹으로 `null`인 지표 셀은 **빈 칸**, 그 밖의 `null`은 `-`로 서로 다르게 보인다

---

## TASK-004. 분류 코드를 최상위 분류명으로 변환

- **상태**: TODO
- **관련**: REQ-004
- **범위**: `labangba/categories.ts` — `home/gnb` 호출, `pid`를 따라 최상위까지 거슬러 올라가는 해석

**완료조건**

1. 라이브 방송 행의 분류 컬럼에 숫자가 아닌 **최상위 분류명**이 보인다
2. `pid`가 여러 단계인 분류도 최상위까지 올라간다
3. `cats`에 없는 `cid`거나 `gnb` 조회가 실패해도 **목록 전체가 실패하지 않는다** — 해당 셀만 비운다
4. 분류 정보를 캐시하지 않는다 (architecture.md §7)

---

## TASK-005. 유형 토글과 홈쇼핑 목록

- **상태**: TODO
- **관련**: REQ-001 · REQ-003 · REQ-005
- **범위**: `hs` 정규화(다른 필드명, `cat.cat_name`), `TypeToggle.tsx`, 유형별 헤더

**완료조건**

1. 토글로 라이브 방송 ↔ 홈쇼핑을 전환하면 목록이 바뀐다
2. 홈쇼핑도 상위 10건이 보이고 제목·분류·시간·판매량·매출액·상품수가 채워진다
3. 네 번째 컬럼 헤더가 라이브는 `조회수`, 홈쇼핑은 `시청률`로 바뀐다
4. 홈쇼핑의 시청률 셀은 `-`로 보인다 (미제공)
5. 응답이 느린 상태에서 토글을 연달아 눌러도 **이전 유형의 응답이 현재 화면을 덮어쓰지 않는다**

---

## TASK-006. 테이블 네 상태 처리

- **상태**: TODO
- **관련**: REQ-010
- **범위**: `BroadcastTable.tsx`의 `tbody` 분기 — 로딩 · 정상 · 비어 있음 · 오류

**완료조건**

1. 조회 중에는 로딩 표시가 보인다
2. 백엔드를 내리면 오류 표시가 보이고 화면이 깨지지 않는다
3. 목록이 0건이면 안내 문구가 보이고 **헤더는 그대로 유지된다**
4. 네 상태 모두에서 헤더 마크업이 한 곳에서만 나온다 (architecture.md §3)

---

## TASK-007. 로그인 세션으로 마스킹 해제

- **상태**: TODO
- **관련**: REQ-007 · REQ-008
- **범위**: `labangba/session.ts` — 로그인, `Set-Cookie` 보관, 이후 요청에 `Cookie` 부착, 만료 시 1회 재로그인

**완료조건**

1. `.env`에 계정이 있으면 로그인 후 조회해 지표에 **실제 값**이 보인다 (`masked: false`)
2. `.env`에 계정이 없으면 로그인을 시도하지 않고 비로그인으로 조회한다 — 지표 셀은 빈 칸, 나머지 컬럼은 정상
3. 로그인이 실패해도(`result !== 1`) 요청 전체가 실패하지 않고 2번과 같은 화면이 된다
4. `/api/broadcasts` 응답과 브라우저 네트워크 탭 어디에도 계정·쿠키가 없다 (CON-008)
5. 쿠키가 서버 메모리에만 있고 파일·저장소에 쓰이지 않는다

> **메모** — 2026-08-10 `.env`에 계정이 채워져 `BLOCKED` 해제. 완료조건 2·3은 계정을 잠시 비워 확인한다.

---

## TASK-008. 1분 주기 자동 갱신

- **상태**: TODO
- **관련**: REQ-011
- **범위**: `useBroadcasts.ts`의 React Query 옵션 (architecture.md §9)

**완료조건**

1. 화면을 열어두면 1분마다 재조회가 일어난다 (네트워크 탭으로 확인)
2. 갱신 시 화면이 로딩으로 되돌아가지 않고 값만 바뀐다
3. 유형을 되돌렸을 때 이전에 받아둔 옛 값이 보이지 않는다 (`gcTime: 0`)
4. 폴링 중 재조회가 실패해도 직전 목록이 유지되고 오류 화면으로 바뀌지 않는다

---

## TASK-009. README와 AGENT_USAGE 작성

- **상태**: TODO
- **관련**: CON-009 · CON-011
- **범위**: `README.md` 실행 방법, `AGENT_USAGE.md` 템플릿 채우기

**완료조건**

1. `README.md`에 **작업 환경(macOS, Node 버전)** 과 실행 명령이 적혀 있다
2. `node_modules`를 지우고 README대로만 따라 해서 화면이 뜬다
3. `.env` 설정 방법과, 계정이 없을 때 화면이 어떻게 보이는지가 적혀 있다
4. `AGENT_USAGE.md`의 네 항목이 사실대로 채워져 있다

---

## 제안 (미승인)

없음.
