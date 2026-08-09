import type { BroadcastListResponse, BroadcastRow, BroadcastType } from '@shared/types';
import { loadTopLevelCategoryNames, type TopLevelCategoryName } from './categories';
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

  // 목록과 분류는 서로를 기다릴 이유가 없다. 분류 조회는 실패해도 예외를 던지지 않는다.
  const [{ data }, topLevelCategoryName] = await Promise.all([
    postJson<AssignmentListResponse<LiveBroadcast>>('/api/assignment/list', { type }, cookie),
    loadTopLevelCategoryNames(),
  ]);

  const masked = data.mask === true;
  const response: BroadcastListResponse = {
    type,
    masked,
    rows: data.list.slice(0, MAX_ROWS).map((item) => toRow(item, topLevelCategoryName)),
  };

  return { response, masked, usedCookie: cookie !== null };
}

function toRow(item: LiveBroadcast, topLevelCategoryName: TopLevelCategoryName): BroadcastRow {
  return {
    id: item.objectID,
    title: item.title ?? '',
    category: topLevelCategoryName(item.cid),
    startedAt: item.datetime_start,
    viewership: item.visit_cnt,
    salesCount: item.sales_cnt,
    salesAmount: item.sales_amt,
    productCount: item.product_cnt,
  };
}
