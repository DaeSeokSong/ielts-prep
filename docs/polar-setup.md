# Polar.sh Billing Setup

Polar는 Merchant of Record(MoR) 결제 플랫폼으로, 글로벌 세금/VAT를 자동 처리해주는 SaaS입니다. 무서버 통합으로 빠르게 출시 가능.

## 사전 준비

| 항목 | 비고 |
|---|---|
| Polar 계정 | <https://polar.sh> 가입 — GitHub OAuth |
| Organization (신규) | **본 앱 전용** organization 1개 생성 — 기존 운영 중인 다른 org와 분리 |
| Stripe 연결 (자동) | 새 organization 생성 후 Polar Dashboard → Finance에서 자동 안내 |
| 사업자 등록증 (한국) | 1년 매출 ₩600만 초과 시 필요 — 한 사업자등록으로 여러 org 운영 가능 |

## 0단계 — 기존 운영 중인 Polar Organization과의 관계

**이미 다른 Polar organization을 운영 중이라면 (예: UtopiAI 등 별도 서비스):**

| 항목 | 같은 org에 추가 ❌ | **별도 org 생성 ✅ (권장)** |
|---|---|---|
| 매출/customer 데이터 | 섞임 | 깨끗하게 분리 |
| 분석/리포트 | 한 dashboard에 혼재 | 별도 dashboard |
| Stripe 정산 | 한 계좌에 합산 | 별도 정산 (또는 같은 Stripe 공유 가능) |
| 사업적 분리 | 어려움 | 쉬움 (향후 매각/이전 가능) |
| 세금 신고 | 합산 | 분리 신고 가능 |
| 회계 | 매출 분류 작업 필요 | 자동 분리 |
| Polar 로그인 | — | 같은 GitHub 계정으로 모두 관리 |
| 코드 영향 | — | 없음 (`polarConfig.js`의 checkoutUrls만 새 org 것으로) |

**결론**: 같은 Polar 로그인으로 **여러 organization을 동시에 소유 가능**. UtopiAI는 그대로 두고 IELTS Prep용 새 organization을 만드는 게 정공.

### 새 Organization 생성 단계

1. <https://polar.sh/dashboard> 접속 (기존 로그인 그대로)
2. 좌하단 organization 드롭다운 → **"Create organization"**
3. 이름: `IELTS Prep` (한국어도 가능 — 결제 영수증에 표시됨)
4. Slug: `ielts-prep` (URL-safe 영문, 변경 어려움 — 신중)
5. 통화 기본값: **USD** (Polar 백엔드 통화)
6. Stripe Connect — 새 organization마다 Stripe 연결을 별도로 묻습니다:
   - **옵션 A**: 같은 Stripe 계정 재사용 (사업자등록증 1개로 운영) — 권장
   - **옵션 B**: 별도 Stripe 계정 생성 (완전 분리) — 회계 분리 원하면

생성 직후 dashboard 좌상단에 organization 이름이 표시됩니다. 드롭다운으로 UtopiAI ↔ IELTS Prep 자유롭게 전환.

## 1단계 — Organization 확인 (이미 0단계에서 완료)

[src/lib/polarConfig.js](../src/lib/polarConfig.js)의 `organizationSlug` 필드에 위에서 정한 slug (`ielts-prep`)를 입력합니다. 이 값은 메타데이터용이며, 실제 결제는 checkout URL에 의해 자동으로 해당 org로 라우팅됩니다.

## 2단계 — Subscription Product 4개 생성

각 product마다 다음 작업 반복:

1. Dashboard → Products → "Create product"
2. 다음 4개 모두 생성:

| 이름 | 가격 | 결제 주기 |
|---|---|---|
| **IELTS Prep — Plus (Monthly)**  | $1.49 USD | Recurring monthly |
| **IELTS Prep — Plus (Yearly)**   | $14.99 USD | Recurring yearly  |
| **IELTS Prep — Premium (Monthly)** | $3.99 USD | Recurring monthly |
| **IELTS Prep — Premium (Yearly)**  | $39.99 USD | Recurring yearly  |

각 product 생성 시:
- Type: **Subscription**
- Trial period (Premium만): **7 days**
- "Show on storefront": OFF (앱 안에서만 결제)

## 3단계 — Checkout Link 받기

각 product 페이지에서:
1. "Checkout link" 클릭
2. URL 복사 (예: `https://buy.polar.sh/polar_cl_AbCdEf123`)
3. [src/lib/polarConfig.js](../src/lib/polarConfig.js)의 `checkoutUrls`에 붙여넣기:

```js
checkoutUrls: {
  'plus_monthly':    'https://buy.polar.sh/polar_cl_xxx',
  'plus_yearly':     'https://buy.polar.sh/polar_cl_yyy',
  'premium_monthly': 'https://buy.polar.sh/polar_cl_zzz',
  'premium_yearly':  'https://buy.polar.sh/polar_cl_www',
},
```

## 4단계 — Product UUID 매핑

각 product의 URL 끝에 UUID가 노출됨 (예: `/products/01ABC...`).

```js
productToPlan: {
  '01abc-plus-monthly-uuid':    { planId: 'plus',    cycle: 'monthly' },
  '01abc-plus-yearly-uuid':     { planId: 'plus',    cycle: 'yearly'  },
  '01abc-premium-monthly-uuid': { planId: 'premium', cycle: 'monthly' },
  '01abc-premium-yearly-uuid':  { planId: 'premium', cycle: 'yearly'  },
},
```

이 매핑은 결제 완료 후 Polar API에서 받은 `product_id`를 우리 planId로 역변환할 때 사용됩니다.

## 5단계 — Sandbox 테스트

1. polarConfig.js에 `environment: 'sandbox'` 유지
2. <https://sandbox.polar.sh>에서 별도 organization 생성 (sandbox는 production과 분리됨)
3. 같은 4개 product를 sandbox에 만들고 sandbox checkout URL 사용
4. 테스트 카드: `4242 4242 4242 4242` (Stripe test)
5. 결제 완료 후 앱이 자동으로 entitlement 발급되는지 확인

## 6단계 — Production 전환

1. `polarConfig.js` → `environment: 'production'`
2. production checkout URL로 교체
3. Stripe 계정 연결 + 사업자 인증 완료 확인
4. 첫 실거래 1건 시도 후 환불 (테스트)

## Success URL 처리 (이미 구현됨)

[src/App.jsx](../src/App.jsx) 의 `useEffect` 가 `/billing/success?checkout_id=...&customer_session_token=...` 를 감지하면 자동으로:

1. `customer_session_token` localStorage 저장
2. `verifySubscription(token)` 호출 → Polar API 로 active subscription 확인
3. `setEntitlementLocal({planId, cycle, durationDays})` 로 권한 발급
4. URL bar 정리 후 메인 앱으로 진입

서버는 필요 없습니다.

## 24시간 자동 재검증

[src/lib/billing.js](../src/lib/billing.js) 의 `syncEntitlement()` 는 앱 부팅 시마다 호출됩니다 (App.jsx). 사용자가 Polar에서 직접 구독 취소/환불 시 다음 부팅 때 entitlement가 자동으로 free tier로 회귀.

## Customer Portal

이미 결제한 사용자는 Subscription 화면 하단 "결제 / 영수증 관리 (Polar)" 버튼 → Polar 호스팅 포털로 이동 → 카드 변경 / 영수증 다운로드 / 구독 취소 가능.

## 수수료

- Polar: **4% + $0.40** per transaction (MoR 수수료)
- Stripe: 자동 포함
- 글로벌 VAT/Sales Tax: Polar가 자동 징수·납부

App Store IAP의 **30% 수수료 대비 약 7-10배 저렴**.

## ⚠ 모바일 앱 IAP 정책 충돌

Apple App Store + Google Play 모두 **디지털 구독은 자체 IAP 사용을 강제**합니다 (정책 3.1.1 / Play Billing Library).

| 빌드 | Polar 사용 가능? |
|---|---|
| **Web / PWA** | ✅ 자유롭게 사용 |
| **Capacitor Android (Play Store 배포)** | ❌ Play Billing Library 사용 필수 |
| **Capacitor iOS (App Store 배포)** | ❌ StoreKit 사용 필수 |

→ 모바일 앱 출시 시점에는 [docs/billing-mobile-iap.md](billing-mobile-iap.md) 의 IAP 마이그레이션 절차로 전환 필요. 기존 Polar 인프라는 PWA/웹 결제로 유지.

## Webhook (선택)

서버 없이도 entitlement는 작동하지만, Polar webhook을 받고 싶다면:

1. Polar Dashboard → Settings → Webhooks → "Add endpoint"
2. URL: `https://your-server.com/polar/webhook`
3. 이벤트: `subscription.created`, `subscription.updated`, `subscription.canceled`
4. 서명 검증: `@polar-sh/sdk`의 `validateEvent()`

서버 필요. 현재 우리 앱은 client-side polling으로 대체 (`syncEntitlement()`).

## 디버깅 체크리스트

- [ ] sandbox URL이 production env에 들어가 있지 않은지 확인
- [ ] checkoutUrls의 키가 정확히 `planId_cycle` 형식인지 (`plus_monthly` 등)
- [ ] 결제 완료 후 앱이 `?checkout_id=...&customer_session_token=...` URL로 돌아오는지
- [ ] localStorage 의 `ielts_polar_customer_session` 에 토큰이 저장됐는지
- [ ] Polar Dashboard → Customers 에 신규 customer가 생성됐는지

## 비용 예시 (월 1000명 유료 사용자)

- Plus 700명 × $1.49 = **$1,043**
- Premium 300명 × $3.99 = **$1,197**
- 총 매출: **$2,240**
- Polar 수수료 (4% + $0.40 × 1000): $89.60 + $400 = **$489.60**
- 순수익: **$1,750.40 (78%)**

App Store IAP 시: 매출 $2,240 × 30% = **$672 수수료 → 순수익 $1,568 (70%)**.

Polar 통한 웹 결제가 약 **8% 더 수익** + 사용자에게 더 저렴한 가격 유지 가능.
