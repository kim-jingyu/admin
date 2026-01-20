---
name: Admin 배송관리 구조 분리 및 취소/반품/교환 관리 개선
overview: Admin의 배송관리를 Seller처럼 단계별로 분리하고, 취소/반품/교환 관리의 필터와 UI를 개선하여 관리 효율성을 높이는 계획입니다.
todos:
  - id: shipping-process-page
    content: 발송관리 페이지(/order/process) 추가 - PREPARING 상태 주문 발송 처리, 배송정보 일괄 업로드/다운로드, Tracxlogis 주문 생성 기능 구현
    status: completed
  - id: shipping-in-transit-page
    content: 배송중관리 페이지(/order/shipping) 추가 - SHIPPED 상태 주문 전용 관리 페이지 구현
    status: pending
  - id: update-sidebar-menu
    content: 사이드바 메뉴 업데이트 - 발송관리, 배송중관리 메뉴 추가
    status: completed
    dependencies:
      - shipping-process-page
      - shipping-in-transit-page
  - id: cancel-management-improvement
    content: 취소관리 페이지 개선 - 상태별 탭 구조 추가(접수/진행중/완료), 액션 버튼 그룹화
    status: pending
  - id: return-management-improvement
    content: 반품관리 페이지 개선 - 상태별 탭 구조 추가(접수/수거요청중/요청중/완료), 액션 버튼 그룹화
    status: pending
  - id: exchange-management-review
    content: 교환관리 페이지 검토 및 개선 필요성 판단
    status: pending
---

# Admin 배송관리 구조 분리 및 취소/반품/교환 관리 개선 계획

## 현재 상황

### 배송관리

- **Admin 현재 상태**: `DeliveryManagementPage` 하나로 `SHIPPED`, `DELIVERED`, `DELIVERY_FAILED` 상태를 필터로 관리
- **문제점**: 
  - 발송 처리(PREPARING → SHIPPED) 기능이 없음
  - 배송정보 일괄 업로드/다운로드 기능 부재
  - Seller처럼 단계별 전용 페이지가 없어 관리 효율성 저하

### 취소/반품/교환 관리

- **Admin 현재 상태**: 
  - 취소관리: 필터로 `CANCEL_REQUESTED`, `CANCELED_PENDING` 구분, 모든 처리 기능 통합
  - 반품관리: 필터로 여러 상태 구분, 모든 처리 기능 통합
- **문제점**: 
  - 상태별 처리 단계가 명확하지 않음
  - Seller처럼 단계별 페이지는 필요 없지만, UI/UX 개선 필요

## 1. 배송관리 구조 분리

### 1.1 발송관리 페이지 추가 (`/order/process`)

**목적**: PREPARING 상태 주문을 발송 처리하는 전용 페이지

**주요 기능**:

- PREPARING 상태 주문 목록 조회 (`fetchDataUrl: "/order-items?status=PREPARING"`)
- 배송정보 일괄 업로드 (Excel)
  - Tracxlogis 송장일괄등록샘플 다운로드
  - Excel 파일 업로드로 배송정보 일괄 등록 (`/shipping/batch/` API)
  - 업로드 결과 표시 (성공/실패 내역)
- 배송정보 일괄 다운로드
  - PREPARING 상태 주문을 Excel로 다운로드
- Tracxlogis 주문 생성 (`/tracxlogis/order/create` API)
- 개별 배송 처리
- 선택 항목 취소 요청 (`/order-items/cancel-request`)
- 발주 관리로 롤백 (`/order-items/rollback-to-paid`)

**참고 파일**:

- Seller 발송관리: [`39f-seller/src/pages/Order/Lists/shippingManagementPage.tsx`](39f-seller/src/pages/Order/Lists/shippingManagementPage.tsx)
- 기존 Admin 배송관리: [`39f-admin/src/pages/Order/Lists/DeliveryManagementPage.tsx`](39f-admin/src/pages/Order/Lists/DeliveryManagementPage.tsx)

### 1.2 배송중관리 페이지 추가 (`/order/shipping`)

**목적**: SHIPPED 상태 주문만 필터링하여 관리

**주요 기능**:

- SHIPPED 상태 주문 목록 조회 (`fetchDataUrl: "/order-items?status=SHIPPED"`)
- 운송장 번호 수정
- 배송 완료 처리 (`/order-items/complete/delivery`)
- 배송 상태 되돌리기 (롤백 기능)
- Excel 다운로드

**참고 파일**:

- Seller 배송중관리: [`39f-seller/src/pages/Order/Lists/ShippingInTransitPage.tsx`](39f-seller/src/pages/Order/Lists/ShippingInTransitPage.tsx)

### 1.3 배송관리 페이지 유지 및 개선 (`/order/delivery`)

**목적**: SHIPPED, DELIVERED 상태 주문의 상세 관리 (송장 수정, 상태 강제 변경 등)

**개선 사항**:

- 현재 기능 유지 (송장 수정, 상태 강제 변경, 구매확정 보류 등)
- 필터 옵션 유지 (SHIPPED, DELIVERED, DELIVERY_FAILED)
- 또는 배송완료 전용 페이지로 분리 고려 (선택적)

### 1.4 사이드바 메뉴 업데이트

**변경 사항**:

```typescript
// 기존
{
  title: '배송관리',
  to: '/order/delivery',
}

// 변경 후
{
  title: '주문관리',
  subMenus: [
    { title: '주문목록', to: '/order/lists' },
    { title: '발주관리', to: '/order/purchase' },
    { title: '발송관리', to: '/order/process' },      // 신규
    { title: '배송중관리', to: '/order/shipping' },    // 신규
    { title: '배송관리', to: '/order/delivery' },      // 기존 유지 또는 배송완료관리로 변경
    // ...
  ]
}
```

## 2. 취소/반품/교환 관리 개선

### 2.1 취소관리 페이지 개선

**현재 구조**: 필터로 `CANCEL_REQUESTED`, `CANCELED_PENDING` 구분

**개선 방안**:

1. **상태별 탭 추가** (추천)

   - 탭 구조: "취소 접수" | "취소 진행중" | "취소 완료"
   - 각 탭에서 해당 상태의 주문만 표시
   - 필터는 판매자, 날짜 등으로 유지

2. **필터 개선**

   - 상태 필터 옵션 확장
   - 더 명확한 상태 라벨링

3. **액션 버튼 그룹화**

   - 접수 탭: 취소 요청 처리, 취소 사유 변경, 취소 철회
   - 진행중 탭: 취소 완료 처리
   - 완료 탭: 취소 철회 (이력 확인용)

**참고 파일**:

- Admin 취소관리: [`39f-admin/src/pages/Order/Lists/CancelManagementPage.tsx`](39f-admin/src/pages/Order/Lists/CancelManagementPage.tsx)
- Seller 취소관리: `39f-seller/src/pages/Order/Cancel/`

### 2.2 반품관리 페이지 개선

**현재 구조**: `ReturnExchangeBasePage` 기반, 필터로 여러 상태 구분

**개선 방안**:

1. **상태별 탭 추가**

   - 탭 구조: "반품 접수" | "수거 요청중" | "반품 요청중" | "반품 완료"
   - 각 탭의 주요 액션 버튼을 해당 단계에 맞게 표시

2. **반품 상태 필터 명확화**

   - 현재: `RETURN_REQUESTED`, `RETURN_PICKUP_PENDING`, `RETURNED_PENDING`, `RETURNED`
   - 탭으로 단계별 구분

**참고 파일**:

- Admin 반품관리: [`39f-admin/src/pages/Order/Lists/ReturnManagementPage.tsx`](39f-admin/src/pages/Order/Lists/ReturnManagementPage.tsx)
- Seller 반품관리: `39f-seller/src/pages/Order/Return/`

### 2.3 교환관리 페이지 검토

**현재 구조**: 별도 페이지 존재

**개선 필요성**:

- 반품관리와 유사한 구조인지 확인
- 필요시 동일한 탭 구조 적용

**참고 파일**:

- Admin 교환관리: [`39f-admin/src/pages/Order/Lists/ExchangeManagementPage.tsx`](39f-admin/src/pages/Order/Lists/ExchangeManagementPage.tsx)

## 구현 세부 사항

### 공통 컴포넌트

**Tabs 컴포넌트 활용**:

- 기존 `components/Tabs/` 컴포넌트 활용
- 상태별 탭 전환 시 URL 파라미터 또는 상태 관리

### API 엔드포인트

**배송관리**:

- 발송 처리: `/orders/{orderId}/shipping/{orderItemId}` (기존 사용 중)
- 배송정보 일괄 업로드: `/shipping/batch/` (POST/PATCH)
- 배송정보 다운로드: `/order-items/excel?status=PREPARING`
- Tracxlogis 주문 생성: `/tracxlogis/order/create`
- 배송 완료 처리: `/order-items/complete/delivery`
- 롤백: `/order-items/rollback-to-paid`

**취소/반품/교환**:

- 기존 API 그대로 활용 (변경 불필요)

### 파일 구조

```
39f-admin/src/
├── pages/Order/
│   ├── Lists/
│   │   ├── ShippingManagementPage.tsx      (신규 - 발송관리)
│   │   ├── ShippingInTransitPage.tsx       (신규 - 배송중관리)
│   │   ├── DeliveryManagementPage.tsx      (기존 - 배송관리, 유지 또는 개선)
│   │   ├── CancelManagementPage.tsx        (기존 - 개선)
│   │   ├── ReturnManagementPage.tsx        (기존 - 개선)
│   │   └── ExchangeManagementPage.tsx      (기존 - 검토 후 개선)
└── routes/Order/
    └── index.tsx                            (라우트 추가)
```

## 구현 순서

1. **1단계: 발송관리 페이지 추가**

   - `ShippingManagementPage.tsx` 생성
   - Seller 코드 참고하여 Admin에 맞게 수정
   - 라우트 및 사이드바 메뉴 추가

2. **2단계: 배송중관리 페이지 추가**

   - `ShippingInTransitPage.tsx` 생성
   - 라우트 및 사이드바 메뉴 추가

3. **3단계: 취소관리 페이지 개선**

   - 탭 구조 추가
   - 상태별 액션 버튼 그룹화

4. **4단계: 반품관리 페이지 개선**

   - 탭 구조 추가
   - 상태별 액션 버튼 그룹화

5. **5단계: 교환관리 페이지 검토 및 개선** (선택적)