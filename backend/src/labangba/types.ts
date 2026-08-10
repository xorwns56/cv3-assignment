/**
 * 라방바 API 응답 타입. 실제 응답을 관찰해 적었다 (references/관찰기록.md OBS-002).
 * 이 타입들은 labangba/ 밖으로 나가지 않는다. 바깥은 @shared/types 만 안다.
 */

/** 라이브 방송 항목 */
export interface LiveBroadcast {
  objectID: string;
  /** `YYMMDDHHmm` (한국 시간 벽시계) */
  datetime_start: string | null;
  title: string | null;
  cid: number | null;
  visit_cnt: number | null;
  sales_cnt: number | null;
  sales_amt: number | null;
  product_cnt: number | null;
}

/**
 * 홈쇼핑 항목. 라이브 방송과 필드명도 형태도 다르다 (OBS-005).
 * - 분류는 `cats` 조회 없이 항목이 직접 들고 있다
 * - 방송시간이 12자리다. 라이브는 10자리
 * - 시청률은 없다. 비로그인이면 `visit_cnt: null`, 로그인이면 **필드 자체가 없다**
 */
export interface HomeShoppingBroadcast {
  hsshow_id: string;
  /** `YYYYMMDDHHmm` (한국 시간 벽시계) */
  hsshow_datetime_start: string | null;
  hsshow_title: string | null;
  cat: { cat_name: string | null } | null;
  sales_cnt: number | null;
  sales_amt: number | null;
  item_cnt: number | null;
}

/** 분류 하나. `cats`의 값 (references/상품분류API명세.md:15) */
export interface Category {
  /** 상위 분류 ID. `null`이면 최상위 분류 */
  pid: number | null;
  name: string;
}

/** 분류 ID를 key로 갖는다 (references/상품분류API명세.md:13) */
export type CategoryMap = Record<string, Category>;

export interface GnbResponse {
  cats?: CategoryMap;
}

export interface AssignmentListResponse<TItem> {
  list: TItem[];
  /** 비로그인·세션 만료 시 true. 이때 지표 필드는 null로 내려온다 */
  mask?: boolean;
}
