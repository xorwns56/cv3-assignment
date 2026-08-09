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
