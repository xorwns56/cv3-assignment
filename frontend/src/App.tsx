import { useState } from 'react';
import type { BroadcastType } from '@shared/types';
import { BroadcastTable } from './components/BroadcastTable';
import { TypeToggle } from './components/TypeToggle';
import { useBroadcasts } from './hooks/useBroadcasts';

export default function App() {
  const [type, setType] = useState<BroadcastType>('lb');
  const { data } = useBroadcasts(type);

  return (
    <main>
      <h1>라방바 데이터랩 방송 리스트</h1>
      <TypeToggle value={type} onChange={setType} />
      <BroadcastTable type={type} rows={data?.rows ?? []} masked={data?.masked ?? false} />
    </main>
  );
}
