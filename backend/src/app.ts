import express, { type Express } from 'express';

/** Express 앱을 조립하기만 한다. 포트 바인딩은 main.ts가 맡는다. */
export function createApp(): Express {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  return app;
}
