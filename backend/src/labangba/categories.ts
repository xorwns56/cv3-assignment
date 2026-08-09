import { postJson } from './http';
import type { CategoryMap, GnbResponse } from './types';

/** `cid`를 최상위 분류명으로 바꾼다. 알 수 없으면 `null` */
export type TopLevelCategoryName = (cid: number | null) => string | null;

/**
 * 분류 정보를 받아 변환 함수를 만든다 (REQ-004).
 *
 * **조회에 실패해도 예외를 던지지 않는다.** 분류 하나 때문에 목록 전체가 실패하면 안 되므로,
 * 실패하면 항상 `null`을 돌려주는 함수를 준다 — 분류 셀만 값 없음으로 보인다.
 *
 * 요청마다 새로 부른다. 캐시하면 분류가 바뀌었을 때 실제 서비스와 어긋난다 (architecture.md §7).
 */
export async function loadTopLevelCategoryNames(): Promise<TopLevelCategoryName> {
  let cats: CategoryMap | undefined;

  try {
    const { data } = await postJson<GnbResponse>('/api/home/gnb', {});
    cats = data.cats;
  } catch (error) {
    console.warn('[backend] 분류 정보를 가져오지 못했습니다 — 분류 셀을 비웁니다', error);
  }

  if (cats === undefined) return () => null;

  const loaded = cats;
  return (cid) => resolveTopLevelName(loaded, cid);
}

/**
 * `pid`를 따라 최상위(`pid: null`)까지 거슬러 올라가 그 분류명을 돌려준다.
 *
 * 계층이 몇 단계든 따라간다. 중간에 없는 분류를 만나면 최상위를 알 수 없으므로 `null`이다.
 * 방문한 ID를 기억해 `pid`가 서로를 가리켜도 멈춘다 — 응답을 우리가 통제하지 않는다.
 */
function resolveTopLevelName(cats: CategoryMap, cid: number | null): string | null {
  if (cid === null) return null;

  const visited = new Set<string>();
  let key = String(cid);

  while (!visited.has(key)) {
    const category = cats[key];
    if (category === undefined) return null;
    if (category.pid === null) return category.name;

    visited.add(key);
    key = String(category.pid);
  }

  return null;
}
