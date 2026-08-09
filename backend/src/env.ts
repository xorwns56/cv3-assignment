import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// .env는 저장소 루트에 하나만 둔다. backend/src/env.ts 기준으로 두 단계 위.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

// 파일이 없어도 dotenv는 조용히 넘어간다. 계정 없이도 앱은 떠야 한다 (REQ-008).
dotenv.config({ path: resolve(repoRoot, '.env'), quiet: true });

export const PORT = Number(process.env.PORT ?? 4000);

export interface Credentials {
  email: string;
  password: string;
}

function readCredentials(): Credentials | null {
  const email = process.env.LABANGBA_EMAIL?.trim();
  const password = process.env.LABANGBA_PASSWORD?.trim();
  if (!email || !password) return null;
  return { email, password };
}

/** 계정이 없으면 null. 이 경우 로그인을 시도하지 않고 비로그인으로 조회한다 (REQ-008). */
export const credentials = readCredentials();
