import type { BroadcastListResponse, BroadcastRow, BroadcastType } from '@shared/types';
import { postJson } from './http';
import type { AssignmentListResponse, LiveBroadcast } from './types';

/** 과제 페이지 테이블에 보이는 순서대로 위에서 10개 (REQ-002) */
const MAX_ROWS = 10;

export async function fetchBroadcasts(type: BroadcastType): Promise<BroadcastListResponse> {
  const response = await postJson<AssignmentListResponse<LiveBroadcast>>(
    '/api/assignment/list',
    { type },
  );

  const masked = response.mask === true;
  const rows = response.list.slice(0, MAX_ROWS).map(toRow);

  return { type, masked, rows };
}

function toRow(item: LiveBroadcast): BroadcastRow {
  return {
    id: item.objectID,
    title: item.title ?? '',
    // 분류명 변환은 TASK-004에서. 지금은 cid를 그대로 보여준다.
    category: item.cid === null ? null : String(item.cid),
    startedAt: item.datetime_start,
    viewership: item.visit_cnt,
    salesCount: item.sales_cnt,
    salesAmount: item.sales_amt,
    productCount: item.product_cnt,
  };
}
