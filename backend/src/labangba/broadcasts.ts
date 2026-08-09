import type { BroadcastListResponse, BroadcastRow, BroadcastType } from '@shared/types';
import { postJson } from './http';
import { ensureSession, resetSession } from './session';
import type { AssignmentListResponse, LiveBroadcast } from './types';

/** 과제 페이지 테이블에 보이는 순서대로 위에서 10개 (REQ-002) */
const MAX_ROWS = 10;

export async function fetchBroadcasts(type: BroadcastType): Promise<BroadcastListResponse> {
  const first = await requestList(type);

  // 쿠키를 실어 보냈는데도 값이 가려져 있으면 세션이 만료된 것으로 본다.
  // 쿠키가 아예 없었다면(계정 없음·로그인 실패) 다시 시도해도 결과가 같으므로 그대로 둔다.
  if (first.masked && first.usedCookie) {
    resetSession();
    return (await requestList(type)).response;
  }

  return first.response;
}

async function requestList(type: BroadcastType) {
  const cookie = await ensureSession();
  const { data } = await postJson<AssignmentListResponse<LiveBroadcast>>(
    '/api/assignment/list',
    { type },
    cookie,
  );

  const masked = data.mask === true;
  const response: BroadcastListResponse = {
    type,
    masked,
    rows: data.list.slice(0, MAX_ROWS).map(toRow),
  };

  return { response, masked, usedCookie: cookie !== null };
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
