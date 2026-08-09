import type { BroadcastRow } from '@shared/types';
import { formatAmount, formatCount, formatDateTime } from '../lib/format';

/** REQ-003. 네 번째 컬럼 헤더가 유형에 따라 바뀌는 처리는 TASK-005에서. */
const COLUMNS = ['방송정보', '분류', '방송시간', '조회수', '판매량', '매출액', '상품수'];

interface Props {
  rows: BroadcastRow[];
  /** 지표가 가려진 응답인지. 값이 없는 셀을 어떻게 보일지가 이것에 달렸다 */
  masked: boolean;
}

/** 헤더는 이 컴포넌트가 한 번만 그린다. 상태별 본문 분기는 TASK-006에서 여기 tbody에 붙인다. */
export function BroadcastTable({ rows, masked }: Props) {
  /**
   * 지표 셀에 값이 없는 이유가 둘이고 표기가 다르다 (REQ-005 · REQ-009).
   * - 마스킹  — 원래 자물쇠가 들어가는 자리다. 비워 둔다
   * - 미제공  — 홈쇼핑 시청률처럼 줄 값 자체가 없다. `-` 로 표시한다
   */
  const metric = (value: string | null): string => {
    if (value !== null) return value;
    return masked ? '' : '-';
  };

  return (
    <table>
      <thead>
        <tr>
          {COLUMNS.map((column) => (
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
            <td>{formatDateTime(row.startedAt) ?? ''}</td>
            <td>{metric(formatCount(row.viewership))}</td>
            <td>{metric(formatCount(row.salesCount))}</td>
            <td>{metric(formatAmount(row.salesAmount))}</td>
            <td>{formatCount(row.productCount) ?? ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
