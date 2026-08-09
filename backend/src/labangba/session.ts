import { credentials, type Credentials } from '../env';
import { postJson } from './http';

/** 로그인 응답. 성공/실패는 result 값으로 판단한다 (references/로그인API명세.md:31) */
interface SignInResponse {
  result?: number;
}

const SIGN_IN_SUCCESS = 1;

/**
 * 세션 쿠키는 이 변수에만 산다. 파일이나 DB에 쓰지 않고, 프론트로도 내려보내지 않는다.
 * 서버가 재시작되면 사라지고 다음 요청에서 다시 로그인한다.
 */
let sessionCookie: string | null = null;

/** 로그인 요청이 겹치지 않게 진행 중인 요청을 공유한다. */
let loginInFlight: Promise<string | null> | null = null;

export function hasCredentials(): boolean {
  return credentials !== null;
}

/** 저장해 둔 쿠키를 버린다. 만료가 의심될 때 다시 로그인하게 만든다. */
export function resetSession(): void {
  sessionCookie = null;
}

/**
 * 요청에 실을 세션 쿠키를 돌려준다. 필요하면 먼저 로그인한다.
 *
 * 계정이 없거나 로그인에 실패하면 null을 돌려준다. 이때는 비로그인으로 조회해
 * 마스킹된 값을 보여준다 — 로그인 실패로 화면 전체를 실패시키지 않는다 (REQ-008).
 */
export async function ensureSession(): Promise<string | null> {
  if (credentials === null) return null;
  if (sessionCookie !== null) return sessionCookie;

  if (loginInFlight === null) {
    loginInFlight = signIn(credentials).finally(() => {
      loginInFlight = null;
    });
  }
  return loginInFlight;
}

/**
 * 쥐고 있던 세션을 서비스에 반납한다. 서버를 종료할 때 부른다.
 *
 * 이 서비스는 동시 세션을 하나만 허용하고 늦게 로그인하는 쪽을 거부한다 (OBS-003).
 * 반납하지 않고 끄면 세션이 서비스에 남아 다음 로그인이 막힌다.
 */
export async function signOut(): Promise<void> {
  if (sessionCookie === null) return;

  const cookie = sessionCookie;
  resetSession();

  try {
    await postJson('/api/user/sign_out', {}, cookie);
    console.log('[backend] 세션을 반납했습니다');
  } catch (error) {
    console.warn('[backend] 세션 반납에 실패했습니다', error);
  }
}

async function signIn(account: Credentials): Promise<string | null> {
  try {
    const { data, setCookie } = await postJson<SignInResponse>('/api/user/sign_in', account);

    if (data.result !== SIGN_IN_SUCCESS) {
      console.warn('[backend] 로그인 실패 — 비로그인으로 조회합니다 (result=%s)', data.result);
      return null;
    }

    const cookie = toCookieHeader(setCookie);
    if (cookie === null) {
      console.warn('[backend] 로그인은 성공했으나 세션 쿠키가 없습니다 — 비로그인으로 조회합니다');
      return null;
    }

    sessionCookie = cookie;
    console.log('[backend] 로그인 성공 — 마스킹 해제된 값으로 조회합니다');
    return sessionCookie;
  } catch (error) {
    console.warn('[backend] 로그인 요청이 실패했습니다 — 비로그인으로 조회합니다', error);
    return null;
  }
}

/**
 * `Set-Cookie` 여러 줄에서 `이름=값` 부분만 모아 `Cookie` 헤더 한 줄로 만든다.
 * 뒤에 붙는 Path·HttpOnly 같은 속성은 브라우저용이라 요청에 실을 필요가 없다.
 */
function toCookieHeader(setCookie: string[]): string | null {
  const pairs = setCookie
    .map((line) => line.split(';')[0]?.trim())
    .filter((pair): pair is string => pair !== undefined && pair.length > 0);

  return pairs.length === 0 ? null : pairs.join('; ');
}
