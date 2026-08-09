### 방송 데이터 API

**API**
`POST  https://live.ecomm-data.com/api/assignment/list`

**요청 Payload**

* `type`: `lb` 또는 `hs`

  * `lb`: 라이브 방송
  * `hs`: 홈쇼핑

**응답 데이터**

* 방송 목록은 `list` 객체에 담겨 반환됩니다.

#### 라이브 방송 (`type: "lb"`)

| 화면 항목 | 응답 필드            |
| ----- | ---------------- |
| 방송정보  | `title`          |
| 분류    | `cid`            |
| 방송시간  | `datetime_start` |
| 조회수   | `visit_cnt`      |
| 판매량   | `sales_cnt`      |
| 매출액   | `sales_amt`      |
| 상품수   | `product_cnt`    |

#### 홈쇼핑 (`type: "hs"`)

| 화면 항목   | 응답 필드                   |
| ------- | ----------------------- |
| 방송정보    | `hsshow_title`          |
| 분류      | `cat.cat_name`          |
| 방송시간    | `hsshow_datetime_start` |
| 조회수/시청률 | 제공되지 않음                 |
| 판매량     | `sales_cnt`             |
| 매출액     | `sales_amt`             |
| 상품수     | `item_cnt`              |

### 비로그인 사용자 데이터

비로그인 상태에서는 응답에 `mask: true`가 함께 포함됩니다.

이 경우 다음 개인정보성 지표는 `null`로 반환됩니다.

* 조회수/시청률
* 판매량
* 매출액

따라서 화면에서는 `mask` 값과 각 필드의 `null` 여부를 기준으로 해당 데이터를 처리해야 합니다.
