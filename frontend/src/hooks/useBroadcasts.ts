import { useQuery } from '@tanstack/react-query';
import type { BroadcastListResponse, BroadcastRow, BroadcastType } from '@shared/types';
import { fetchBroadcasts } from '../api/broadcasts';

/** 실제 운영 페이지와 같은 주기 (REQ-011, OBS-001) */
const REFETCH_INTERVAL_MS = 60_000;

/** 테이블이 처리해야 하는 네 상태 (REQ-010) */
export type BroadcastsState = 'loading' | 'error' | 'empty' | 'ready';

export interface BroadcastsResult {
  state: BroadcastsState;
  rows: BroadcastRow[];
  /** 지표가 가려진 응답인지 */
  masked: boolean;
}

/**
 * 유형이 바뀌면 queryKey가 바뀐다. 늦게 도착한 이전 유형의 응답이
 * 현재 화면을 덮어쓰지 않는다.
 *
 * 옵션의 이유는 architecture.md §9에 있다. 요약하면 **캐시를 쓰려고 두는 것이 아니다** —
 * 화면 값은 항상 현재 값이어야 하므로(REQ-006) 캐시는 끄고, 폴링과 재조회 실패 처리만 쓴다.
 */
export function useBroadcasts(type: BroadcastType): BroadcastsResult {
  const { data, isPending, isError } = useQuery({
    queryKey: ['broadcasts', type],
    queryFn: () => fetchBroadcasts(type),
    refetchInterval: REFETCH_INTERVAL_MS,
    // 받아 둔 값을 재사용하지 않는다. 화면은 늘 방금 조회한 값이다 (REQ-006)
    staleTime: 0,
    // 유형을 되돌렸을 때 1분 전 값이 잠깐 보이는 것을 막는다 (REQ-006)
    gcTime: 0,
    // 기본 3회는 오류 화면이 7초나 뒤에 뜬다 (REQ-010 ④)
    retry: 1,
  });

  return {
    state: toState(data, isPending, isError),
    rows: data?.rows ?? [],
    masked: data?.masked ?? false,
  };
}

/**
 * 상태 판정 (architecture.md §9).
 *
 * **받아 둔 목록이 있으면 그것이 우선이다.** 폴링 중 재조회가 실패해도 직전 목록을 계속 보여주고
 * 오류 화면으로 바꾸지 않는다 — 1분마다 화면이 깜빡이면 오히려 못 쓴다.
 */
function toState(
  data: BroadcastListResponse | undefined,
  isPending: boolean,
  isError: boolean,
): BroadcastsState {
  if (data !== undefined) return data.rows.length === 0 ? 'empty' : 'ready';
  if (isError) return 'error';
  return isPending ? 'loading' : 'error';
}
