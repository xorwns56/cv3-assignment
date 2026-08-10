import type { BroadcastRow, BroadcastType } from '@shared/types';
import { formatAmount, formatCount, formatDateTime } from '../lib/format';

/** 네 번째 컬럼만 유형에 따라 바뀐다 (REQ-003) */
function columns(type: BroadcastType): string[] {
  return [
    '방송정보',
    '분류',
    '방송시간',
    type === 'lb' ? '조회수' : '시청률',
    '판매량',
    '매출액',
    '상품수',
  ];
}

/** 마스킹된 지표 자리에 넣는 말. 원래 자물쇠가 들어가는 자리다 (REQ-009 · CON-004) */
const LOCKED = '로그인';

/** 홈쇼핑 시청률처럼 서비스가 아직 주지 않는 값 (REQ-005) */
const NOT_READY = '준비중';

interface Props {
  type: BroadcastType;
  rows: BroadcastRow[];
  /** 지표가 가려진 응답인지. 값이 없는 셀을 어떻게 보일지가 이것에 달렸다 */
  masked: boolean;
}

/** 헤더는 이 컴포넌트가 한 번만 그린다. 상태별 본문 분기는 TASK-006에서 여기 tbody에 붙인다. */
export function BroadcastTable({ type, rows, masked }: Props) {
  /**
   * 지표 셀에 값이 없는 이유가 둘이고 표기가 다르다 (REQ-005 · REQ-009).
   * - 마스킹  — 로그인하면 보이는 값이다. `로그인` 을 넣는다
   * - 미제공  — 줄 값 자체가 없다. `-` 로 표시한다
   */
  const metric = (value: string | null): string => value ?? (masked ? LOCKED : '-');

  /**
   * 홈쇼핑 시청률은 **로그인해도 값이 오지 않는다** (OBS-005).
   * 비로그인일 때는 다른 지표와 같이 `로그인`, 로그인하면 `준비중` 이다 (REQ-005).
   */
  const viewership = (row: BroadcastRow): string => {
    if (type === 'hs') return masked ? LOCKED : NOT_READY;
    return metric(formatCount(row.viewership));
  };

  return (
    <table>
      <thead>
        <tr>
          {columns(type).map((column) => (
            <th key={column}>{column}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{row.title}</td>
            {/* 분류는 마스킹 대상이 아니다. 알 수 없으면 미제공과 같은 `-` (REQ-012) */}
            <td>{row.category ?? '-'}</td>
            <td>{formatDateTime(row.startedAt) ?? '-'}</td>
            <td>{viewership(row)}</td>
            <td>{metric(formatCount(row.salesCount))}</td>
            <td>{metric(formatAmount(row.salesAmount))}</td>
            <td>{formatCount(row.productCount) ?? '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
