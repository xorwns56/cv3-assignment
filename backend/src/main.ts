import { createApp } from './app';
import { PORT, credentials } from './env';
import { signOut } from './labangba/session';

const server = createApp().listen(PORT, () => {
  console.log(`[backend] http://localhost:${PORT}`);
  console.log(
    credentials
      ? '[backend] .env 계정 확인 — 로그인 조회'
      : '[backend] .env 계정 없음 — 비로그인 조회 (지표는 마스킹됩니다)',
  );
});

/**
 * 끄기 전에 세션을 반납한다.
 *
 * 라방바는 한 계정에 세션을 하나만 허용하고, 이미 세션이 있으면 새 로그인을 거부한다.
 * 반납하지 않고 끄면 다음에 켤 때 로그인하지 못한다 (docs/architecture.md 세션 처리).
 */
let shuttingDown = false;

async function shutdown(): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  server.close();
  await signOut();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
