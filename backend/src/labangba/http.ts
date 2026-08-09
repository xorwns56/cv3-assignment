const BASE_URL = 'https://live.ecomm-data.com';

/** 라방바 API 호출이 실패했음을 나타낸다. 라우터가 이걸 보고 상태 코드를 정한다. */
export class LabangbaError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'LabangbaError';
  }
}

/**
 * 라방바 API는 전부 POST + JSON 이다. 호출 방식을 여기 한 곳으로 모은다.
 */
export async function postJson<TResponse>(path: string, body: unknown): Promise<TResponse> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (cause) {
    throw new LabangbaError(`라방바 API에 연결하지 못했습니다: ${path}`, { cause });
  }

  if (!response.ok) {
    throw new LabangbaError(`라방바 API가 오류를 반환했습니다: ${path} (HTTP ${response.status})`);
  }

  try {
    return (await response.json()) as TResponse;
  } catch (cause) {
    throw new LabangbaError(`라방바 API 응답을 JSON으로 읽지 못했습니다: ${path}`, { cause });
  }
}
