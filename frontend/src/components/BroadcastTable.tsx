import type { BroadcastRow } from '@shared/types';

/** REQ-003. 네 번째 컬럼 헤더가 유형에 따라 바뀌는 처리는 TASK-005에서. */
const COLUMNS = ['방송정보', '분류', '방송시간', '조회수', '판매량', '매출액', '상품수'];

interface Props {
  rows: BroadcastRow[];
}

/** 헤더는 이 컴포넌트가 한 번만 그린다. 상태별 본문 분기는 TASK-006에서 여기 tbody에 붙인다. */
export function BroadcastTable({ rows }: Props) {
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
            <td>{row.category}</td>
            <td>{row.startedAt}</td>
            <td>{row.viewership}</td>
            <td>{row.salesCount}</td>
            <td>{row.salesAmount}</td>
            <td>{row.productCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
