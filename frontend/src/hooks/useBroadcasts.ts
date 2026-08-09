import { useQuery } from '@tanstack/react-query';
import type { BroadcastType } from '@shared/types';
import { fetchBroadcasts } from '../api/broadcasts';

/**
 * 유형이 바뀌면 queryKey가 바뀐다. 늦게 도착한 이전 유형의 응답이
 * 현재 화면을 덮어쓰지 않는다.
 *
 * 폴링·캐시 옵션은 TASK-008에서 붙인다.
 */
export function useBroadcasts(type: BroadcastType) {
  return useQuery({
    queryKey: ['broadcasts', type],
    queryFn: () => fetchBroadcasts(type),
  });
}
