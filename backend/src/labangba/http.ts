const BASE_URL = 'https://live.ecomm-data.com';

/** 라방바 API 호출이 실패했음을 나타낸다. 라우터가 이걸 보고 상태 코드를 정한다. */
export class LabangbaError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'LabangbaError';
  }
}

export interface LabangbaResult<TResponse> {
  data: TResponse;
  /** 응답의 Set-Cookie 원문. 로그인 시 세션 쿠키를 꺼내는 데만 쓴다. */
  setCookie: string[];
}

/**
 * 라방바 API는 전부 POST + JSON 이다. 호출 방식을 여기 한 곳으로 모은다.
 *
 * @param cookie 로그인해서 받아둔 세션 쿠키. 없으면 비로그인으로 요청한다.
 */
export async function postJson<TResponse>(
  path: string,
  body: unknown,
  cookie?: string | null,
): Promise<LabangbaResult<TResponse>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (cookie) headers['Cookie'] = cookie;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  } catch (cause) {
    throw new LabangbaError(`라방바 API에 연결하지 못했습니다: ${path}`, { cause });
  }

  if (!response.ok) {
    throw new LabangbaError(`라방바 API가 오류를 반환했습니다: ${path} (HTTP ${response.status})`);
  }

  try {
    return { data: (await response.json()) as TResponse, setCookie: response.headers.getSetCookie() };
  } catch (cause) {
    throw new LabangbaError(`라방바 API 응답을 JSON으로 읽지 못했습니다: ${path}`, { cause });
  }
}
