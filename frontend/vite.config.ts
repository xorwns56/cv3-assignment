import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// backend와 같은 기본값을 본다. 포트를 바꿀 때는 두 프로세스가 같은 셸 환경을
// 공유하도록 저장소 루트에서 `PORT=xxxx npm run dev` 로 실행한다.
const BACKEND_PORT = process.env.PORT ?? '4000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@shared': fileURLToPath(new URL('../shared', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: `http://localhost:${BACKEND_PORT}`, changeOrigin: true },
    },
  },
})
