import type { BroadcastType } from '@shared/types';

/** 화면에 보이는 유형 이름. 순서가 곧 버튼 순서다 (REQ-001) */
const TYPES: { value: BroadcastType; label: string }[] = [
  { value: 'lb', label: '라방' },
  { value: 'hs', label: '홈쇼핑' },
];

interface Props {
  value: BroadcastType;
  onChange: (type: BroadcastType) => void;
}

export function TypeToggle({ value, onChange }: Props) {
  return (
    <div className="type-toggle" role="group" aria-label="방송 유형">
      {TYPES.map((type) => (
        <button
          key={type.value}
          type="button"
          aria-pressed={type.value === value}
          onClick={() => onChange(type.value)}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
}
