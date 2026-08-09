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

export interface AssignmentListResponse<TItem> {
  list: TItem[];
  /** 비로그인·세션 만료 시 true. 이때 지표 필드는 null로 내려온다 */
  mask?: boolean;
}
