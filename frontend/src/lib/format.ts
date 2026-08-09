/**
 * 표시 포맷 (docs/requirements.md REQ-012). 전부 순수 함수다.
 *
 * 값이 없으면 `null`을 돌려준다. 빈 칸으로 둘지 `-`로 둘지는 마스킹 여부에
 * 따라 달라지므로, 그 판단은 테이블이 한다.
 */

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 큰 단위부터 본다. 마지막 원은 어떤 값이든 걸리는 기본값이다. */
const AMOUNT_UNITS = [
  { size: 1_000_000_000_000, suffix: '조' },
  { size: 100_000_000, suffix: '억' },
  { size: 10_000, suffix: '만' },
  { size: 1, suffix: '' },
];

/** 단위를 뗀 숫자를 몇 자리까지 보일지. 이 자리를 넘으면 소수점을 버린다. */
const SIGNIFICANT_DIGITS = 3;

/**
 * `YYMMDDHHmm` → `YY.MM.DD (요일) HH:mm`
 * 예: `"2608100602"` → `"26.08.10 (월) 06:02"`
 *
 * 요일만 Date로 계산한다. 연·월·일만 넣어 만들기 때문에 실행 환경의 시간대가
 * 달라도 같은 요일이 나온다.
 */
export function formatDateTime(raw: string | null): string | null {
  if (raw === null || !/^\d{10}$/.test(raw)) return null;

  const year = raw.slice(0, 2);
  const month = raw.slice(2, 4);
  const day = raw.slice(4, 6);
  const hour = raw.slice(6, 8);
  const minute = raw.slice(8, 10);

  const weekday = WEEKDAYS[new Date(2000 + Number(year), Number(month) - 1, Number(day)).getDay()];

  return `${year}.${month}.${day} (${weekday}) ${hour}:${minute}`;
}

/** 천 단위 콤마만 붙인다. 단위 접미사는 없다. 조회수·판매량·상품수용. */
export function formatCount(value: number | null): string | null {
  if (value === null) return null;
  return withComma(value, 0);
}

/**
 * 원 단위 금액을 읽기 쉬운 단위로 바꾼다. 조·억·만·원.
 *
 * 단위를 뗀 숫자가 세 자리를 넘으면 소수점을 버린다.
 * `1849000` 은 `184.9만원` 이 아니라 **`185만원`** 이다.
 *
 * 예: `1234500000000` → `"1.23조원"`, `150000000` → `"1.5억원"`,
 *     `1849000` → `"185만원"`, `99999999` → `"1억원"`, `9500` → `"9,500원"`
 */
export function formatAmount(value: number | null): string | null {
  if (value === null) return null;

  const unit = AMOUNT_UNITS[pickUnitIndex(value)];
  const scaled = value / unit.size;

  return `${withComma(scaled, decimalPlaces(scaled))}${unit.suffix}원`;
}

/**
 * 쓸 단위를 고른다.
 *
 * 값의 크기로 먼저 고르되, **반올림한 결과가 다음 단위에 닿으면 단위를 올린다.**
 * 99,999,999원은 만 단위로 9,999.99…라서 그대로 두면 `10,000만원`이 된다. `1억원`이 맞다.
 */
function pickUnitIndex(value: number): number {
  const size = Math.abs(value);

  let index = AMOUNT_UNITS.findIndex((unit) => size >= unit.size);
  if (index === -1) index = AMOUNT_UNITS.length - 1;
  if (index === 0) return index;

  const scaled = value / AMOUNT_UNITS[index].size;
  const rounded = roundTo(scaled, decimalPlaces(scaled));
  const nextUnitUp = AMOUNT_UNITS[index - 1];

  return Math.abs(rounded) * AMOUNT_UNITS[index].size >= nextUnitUp.size ? index - 1 : index;
}

/**
 * 정수부가 이미 세 자리를 채웠으면 소수점을 쓰지 않는다.
 * 남는 자리만 소수점에 내주되 두 자리를 넘지 않는다.
 */
function decimalPlaces(scaled: number): number {
  const integerDigits = String(Math.floor(Math.abs(scaled))).length;
  return Math.max(0, Math.min(2, SIGNIFICANT_DIGITS - integerDigits));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** 천 단위 콤마를 붙이고, 소수점은 주어진 자리에서 반올림한다. 뒤에 남는 0은 뗀다. */
function withComma(value: number, decimals: number): string {
  return value.toLocaleString('ko-KR', { maximumFractionDigits: decimals });
}
