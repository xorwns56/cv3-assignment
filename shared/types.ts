/**
 * backend와 frontend가 공유하는 API 계약.
 *
 * 이 폴더는 npm 패키지가 아니라 tsconfig path alias(`@shared/*`)로만 연결된다.
 * 따라서 여기에는 **타입만** 둔다. 값(상수·함수)을 두면 런타임에 해석되지 않아 깨진다.
 * 가져올 때도 반드시 `import type` 을 쓴다.
 */

/** 방송 유형. `lb` 라이브 방송, `hs` 홈쇼핑 */
export type BroadcastType = 'lb' | 'hs';

/**
 * 테이블 한 행.
 *
 * 지표 3종이 `null`이 되는 경로는 둘이고 화면 표기가 다르다.
 * - 마스킹  — 응답의 `masked`가 true이고 값이 null → 빈 칸 (자물쇠 자리)
 * - 미제공  — 그 밖의 null (홈쇼핑 시청률 등)        → `-`
 */
export interface BroadcastRow {
  id: string;
  /** 방송정보 (제목) */
  title: string;
  /** 최상위 분류명. 알 수 없으면 null */
  category: string | null;
  /**
   * 방송 시작 시각. 외부 API가 주는 `YYMMDDHHmm` 문자열 그대로다.
   * 예: `"2608100602"` = 2026년 8월 10일 06시 02분 (한국 시간)
   *
   * Date로 바꾸지 않고 문자열로 넘긴다. Date로 바꾸면 서버나 브라우저의
   * 시간대 설정에 따라 시각이 몇 시간씩 밀려서, 실제 서비스 화면과 다른
   * 시각이 표시될 수 있다. 자리를 끊어 읽는 일은 `lib/format.ts`가 한다.
   */
  startedAt: string | null;
  /** 라이브는 조회수, 홈쇼핑은 시청률. 홈쇼핑은 API가 주지 않아 항상 null */
  viewership: number | null;
  salesCount: number | null;
  /** 원 단위 */
  salesAmount: number | null;
  productCount: number | null;
}

export interface BroadcastListResponse {
  type: BroadcastType;
  /** 비로그인·세션 만료로 지표가 가려진 응답인지 */
  masked: boolean;
  rows: BroadcastRow[];
}

export interface ApiErrorResponse {
  message: string;
}
