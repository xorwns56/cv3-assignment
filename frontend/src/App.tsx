import { BroadcastTable } from './components/BroadcastTable';
import { useBroadcasts } from './hooks/useBroadcasts';

export default function App() {
  // 유형 토글은 TASK-005에서. 지금은 라이브 방송만 본다.
  const { data } = useBroadcasts('lb');

  return (
    <main>
      <h1>라방바 데이터랩 방송 리스트</h1>
      <BroadcastTable rows={data?.rows ?? []} masked={data?.masked ?? false} />
    </main>
  );
}
