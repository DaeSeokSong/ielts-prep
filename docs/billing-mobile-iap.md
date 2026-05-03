# Mobile IAP Migration (Apple / Google)

Polar 결제는 **웹/PWA**에서만 사용 가능합니다. App Store / Play Store 정식 배포 시 다음 정책에 따라 IAP 의무화.

## Apple App Store Review Guideline 3.1.1

> Apps offering "in-app purchases" features **must use Apple's in-app purchase system**.

위반 시 → 심사 거절 (RC #80)

## Google Play Billing Policy

> Developers offering products within a game or in-app must use Google Play's billing system as the method of payment.

위반 시 → 앱 정지

## 권장 마이그레이션 — RevenueCat

[RevenueCat](https://www.revenuecat.com/)이 사실상 표준 — IAP 추상화 + 영수증 검증 + entitlement 동기화.

### Capacitor RevenueCat plugin

```bash
npm install @revenuecat/purchases-capacitor
npx cap sync
```

### 셋업 단계

1. App Store Connect / Play Console에서 **subscription product 4개 등록**:
   - `ielts_plus_monthly` ($1.49)
   - `ielts_plus_yearly` ($14.99)
   - `ielts_premium_monthly` ($3.99)
   - `ielts_premium_yearly` ($39.99)
2. RevenueCat dashboard → Products → 위 SKU 4개 mapping
3. RevenueCat → Entitlements: `plus`, `premium` 정의
4. 위 entitlements를 4개 product에 할당

### 코드 변경

[src/lib/billing.js](../src/lib/billing.js)를 platform 분기로:

```js
import { Capacitor } from '@capacitor/core';

export async function purchase(planId, cycle) {
  if (Capacitor.isNativePlatform()) {
    // RevenueCat path
    const { Purchases } = await import('@revenuecat/purchases-capacitor');
    const offerings = await Purchases.getOfferings();
    const productId = `ielts_${planId}_${cycle}`;
    const pkg = offerings.current.availablePackages.find(p => p.product.identifier === productId);
    const { customerInfo } = await Purchases.purchasePackage({ aPackage: pkg });
    if (customerInfo.entitlements.active[planId]) {
      setEntitlementLocal({ planId, cycle, durationDays: cycle === 'yearly' ? 365 : 30 });
    }
  } else {
    // Web path — existing Polar flow
    openCheckout({ planId, cycle });
  }
}
```

### Apple Developer 자산

- [ ] App Store Connect 가입 ($99/년)
- [ ] Bank account + W-8BEN (해외) / 사업자등록증 (한국)
- [ ] RevenueCat → App Store API key 등록
- [ ] Sandbox 테스터 계정 추가 → 시뮬레이션 결제

### Play Console 자산

- [ ] Google Play Console 가입 ($25 일회)
- [ ] Merchant Center + Play Billing Library 활성화
- [ ] RevenueCat → Service account JSON 업로드
- [ ] License tester 추가

## 가격 정책 — IAP 환산

App Store / Play Store는 **base currency (USD)** + **자동 환산** 모델. 따라서 [src/lib/subscription.js](../src/lib/subscription.js) 의 USD 가격이 그대로 사용됨:

| Product | USD | KRW (자동) |
|---|---|---|
| `ielts_plus_monthly` | $1.49 | ₩1,900 |
| `ielts_plus_yearly` | $14.99 | ₩19,900 |
| `ielts_premium_monthly` | $3.99 | ₩4,900 |
| `ielts_premium_yearly` | $39.99 | ₩49,900 |

스토어가 환율 변동을 자체 흡수하므로 우리는 USD만 신경 쓰면 됨.

## 수수료 비교 (월 1000 유료 사용자 기준)

| 채널 | 수수료 | 순수익 (매출 $2,240) |
|---|---|---|
| Polar (웹 결제) | ~22% | $1,750 (78%) |
| Apple IAP (Small Business 가입 시) | 15% | $1,904 (85%) |
| Apple IAP (일반) | 30% | $1,568 (70%) |
| Google IAP (Small Business) | 15% | $1,904 (85%) |
| Google IAP (일반) | 30% | $1,568 (70%) |

**Apple Small Business Program** ($1M 미만 매출): 수수료 30% → **15%**. 자동 적용 — 가입 신청 필수.
**Google Play 자동 30% → 15%**: $1M 미만 자동 적용.

→ 첫 1년차 인디 개발자라면 **IAP가 Polar보다 수익률 유리**. 웹은 Polar로 보조 매출.

## 하이브리드 전략 (권장)

1. **웹/PWA 사용자**: Polar로 결제 (한국 사용자 KRW 직접 결제 + 부가세 자동)
2. **모바일 앱 사용자**: 자동으로 IAP로 결제 (스토어 정책 준수)
3. 두 채널 entitlement는 동일한 [src/lib/subscription.js](../src/lib/subscription.js) `setEntitlementLocal()`로 통합

`Capacitor.isNativePlatform()` 분기로 구현. 아래 TODO 체크리스트 참고.

## TODO

- [ ] `@revenuecat/purchases-capacitor` 설치
- [ ] App Store Connect / Play Console product 등록
- [ ] RevenueCat entitlements 매핑
- [ ] [billing.js](../src/lib/billing.js) `purchase()` platform 분기 추가
- [ ] [subscription.jsx](../src/screens/subscription.jsx) "구독" 버튼이 platform-aware 되도록
- [ ] 영수증 검증 (RevenueCat 자동)
- [ ] 환불·구독 취소 처리 (RevenueCat webhook → 자체 sync 함수)
- [ ] Apple Small Business Program 신청 (2025 기준 자동, 응시는 수동)
- [ ] iOS 빌드 시점에 처음 활성화 (Phase 6+ 작업)

## 정책 회피 옵션 (참고)

| 옵션 | 설명 | 비추 이유 |
|---|---|---|
| Reader app 분류 | 외부 결제 허용 | IELTS 학습은 reader 분류 X |
| EU DMA 외부 결제 | EU만 외부 결제 허용 (2024-) | 다른 시장은 여전히 IAP |
| Web-only 배포 | 모바일 앱 안 만듦 | 사용자 접근성 ↓ |

→ 정공법: **하이브리드 (웹 Polar + 모바일 IAP)** 가 최선.
