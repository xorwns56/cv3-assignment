import { createApp } from './app';
import { PORT, credentials } from './env';

createApp().listen(PORT, () => {
  console.log(`[backend] http://localhost:${PORT}`);
  console.log(
    credentials
      ? '[backend] .env 계정 확인 — 로그인 조회'
      : '[backend] .env 계정 없음 — 비로그인 조회 (지표는 마스킹됩니다)',
  );
});

// 끄기 전에 세션을 반납하지 않는다. 강제 종료·크래시에서는 어차피 실행되지 않아 믿을 수 없고,
// 세션이 남아 잠기더라도 다음 로그인이 sess_id로 스스로 푼다 (docs/architecture.md 세션 처리).
