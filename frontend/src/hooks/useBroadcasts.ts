import { useQuery } from '@tanstack/react-query';
import type { BroadcastRow, BroadcastType } from '@shared/types';
import { fetchBroadcasts } from '../api/broadcasts';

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
 * 폴링·캐시 옵션은 TASK-008에서 붙인다.
 */
export function useBroadcasts(type: BroadcastType): BroadcastsResult {
  const { data, isPending, isError } = useQuery({
    queryKey: ['broadcasts', type],
    queryFn: () => fetchBroadcasts(type),
  });

  return {
    state: toState(isPending, isError, data?.rows.length ?? 0),
    rows: data?.rows ?? [],
    masked: data?.masked ?? false,
  };
}

/** 순서가 곧 우선순위다. 조회 중인지 → 실패했는지 → 받아온 게 있는지 (architecture.md §9) */
function toState(isPending: boolean, isError: boolean, rowCount: number): BroadcastsState {
  if (isPending) return 'loading';
  if (isError) return 'error';
  return rowCount === 0 ? 'empty' : 'ready';
}
