import { Router } from 'express';
import type { ApiErrorResponse, BroadcastType } from '@shared/types';
import { fetchBroadcasts } from '../labangba/broadcasts';

/** 홈쇼핑(`hs`)은 TASK-005에서 추가한다. */
const SUPPORTED_TYPES: BroadcastType[] = ['lb'];

function parseType(value: unknown): BroadcastType | null {
  return SUPPORTED_TYPES.find((type) => type === value) ?? null;
}

export const broadcastsRouter = Router();

broadcastsRouter.get('/broadcasts', async (req, res) => {
  const type = parseType(req.query.type);
  if (type === null) {
    const body: ApiErrorResponse = { message: '지원하지 않는 type 입니다.' };
    res.status(400).json(body);
    return;
  }

  try {
    // 화면 값은 항상 실제 현재 값이어야 한다 (REQ-006). 중간 캐시를 막는다.
    res.set('Cache-Control', 'no-store');
    res.json(await fetchBroadcasts(type));
  } catch (error) {
    console.error('[backend] 방송 목록 조회 실패', error);
    const body: ApiErrorResponse = { message: '방송 목록을 가져오지 못했습니다.' };
    res.status(502).json(body);
  }
});
