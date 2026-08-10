import type { BroadcastListResponse, BroadcastRow, BroadcastType } from '@shared/types';
import { loadTopLevelCategoryNames } from './categories';
import { postJson } from './http';
import { ensureSession, resetSession } from './session';
import type { AssignmentListResponse, HomeShoppingBroadcast, LiveBroadcast } from './types';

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
  const { masked, rows } = type === 'lb' ? await liveRows(cookie) : await homeShoppingRows(cookie);

  return { response: { type, masked, rows }, masked, usedCookie: cookie !== null };
}

/** 라이브 방송. 분류는 `cid` 숫자뿐이라 `cats`를 따로 받아 최상위 분류명으로 바꾼다 (REQ-004) */
async function liveRows(cookie: string | null) {
  // 목록과 분류는 서로를 기다릴 이유가 없다. 분류 조회는 실패해도 예외를 던지지 않는다.
  const [{ data }, topLevelCategoryName] = await Promise.all([
    fetchList<LiveBroadcast>('lb', cookie),
    loadTopLevelCategoryNames(),
  ]);

  return {
    masked: data.mask === true,
    rows: topRows(data.list).map(
      (item): BroadcastRow => ({
        id: item.objectID,
        title: item.title ?? '',
        category: topLevelCategoryName(item.cid),
        startedAt: item.datetime_start,
        viewership: item.visit_cnt,
        salesCount: item.sales_cnt,
        salesAmount: item.sales_amt,
        productCount: item.product_cnt,
      }),
    ),
  };
}

/** 홈쇼핑. 분류명을 응답이 직접 주므로 `cats`를 부르지 않는다 (REQ-004) */
async function homeShoppingRows(cookie: string | null) {
  const { data } = await fetchList<HomeShoppingBroadcast>('hs', cookie);

  return {
    masked: data.mask === true,
    rows: topRows(data.list).map(
      (item): BroadcastRow => ({
        id: item.hsshow_id,
        title: item.hsshow_title ?? '',
        category: item.cat?.cat_name ?? null,
        startedAt: toShortYear(item.hsshow_datetime_start),
        // 시청률은 어느 값도 오지 않는다 — 비로그인이면 null, 로그인이면 필드가 아예 없다 (REQ-005)
        viewership: null,
        salesCount: item.sales_cnt,
        salesAmount: item.sales_amt,
        productCount: item.item_cnt,
      }),
    ),
  };
}

function fetchList<TItem>(type: BroadcastType, cookie: string | null) {
  return postJson<AssignmentListResponse<TItem>>('/api/assignment/list', { type }, cookie);
}

function topRows<TItem>(list: TItem[]): TItem[] {
  return list.slice(0, MAX_ROWS);
}

/**
 * 홈쇼핑은 방송시간을 12자리(`YYYYMMDDHHmm`)로 준다. 라이브는 10자리(`YYMMDDHHmm`)다 (OBS-005).
 * 유형별 형태 차이는 여기서 흡수한다 — 프론트가 유형을 알 이유가 없다 (architecture.md §5).
 *
 * 세기를 떼기만 한다. `Date`로 바꾸지 않으므로 시간대에 따라 시각이 밀릴 일이 없다.
 */
function toShortYear(raw: string | null): string | null {
  if (raw === null) return null;
  return /^\d{12}$/.test(raw) ? raw.slice(2) : raw;
}
