import type { ApiErrorResponse, BroadcastListResponse, BroadcastType } from '@shared/types';

/** 프론트는 자체 백엔드만 본다. 라방바 API와 자격증명은 백엔드 안에서 끝난다. */
export async function fetchBroadcasts(type: BroadcastType): Promise<BroadcastListResponse> {
  const response = await fetch(`/api/broadcasts?type=${type}`);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorResponse | null;
    throw new Error(body?.message ?? `방송 목록 요청이 실패했습니다 (HTTP ${response.status})`);
  }

  return (await response.json()) as BroadcastListResponse;
}
