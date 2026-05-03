// src/screens/subscription.jsx — paywall / plan picker
import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader } from '../components/shell.jsx';
import { Icon } from '../components/common.jsx';
import { PLANS, useEntitlement, setEntitlementLocal, startTrial, cancelSubscription } from '../lib/subscription.js';
import { openCheckout, openCustomerPortal, isBillingConfigured } from '../lib/billing.js';

const CURRENCY_KEY = 'ielts_currency';

function detectCurrency() {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    if (saved === 'KRW' || saved === 'USD') return saved;
    // Default by locale: ko-KR → KRW, else USD
    const lang = (navigator.language || '').toLowerCase();
    if (lang.startsWith('ko') || lang.includes('kr')) return 'KRW';
    return 'USD';
  } catch (e) { return 'USD'; }
}

function fmt(amount, currency) {
  if (currency === 'USD') return '$' + amount.toFixed(2);
  return '₩' + amount.toLocaleString('ko-KR');
}

export function Screen_Subscription() {
  const { t, lang } = useT();
  const nav = useNav();
  const ent = useEntitlement();
  const [cycle, setCycle] = React.useState('yearly');  // 'monthly' | 'yearly'
  const [currency, setCurrency] = React.useState(() => detectCurrency());
  const [busy, setBusy] = React.useState(null);

  React.useEffect(() => {
    try { localStorage.setItem(CURRENCY_KEY, currency); } catch (e) {}
  }, [currency]);

  const purchase = async (planId) => {
    setBusy(planId);
    try {
      if (isBillingConfigured()) {
        // Polar checkout — redirects out of the SPA and bounces back via successUrl.
        const opened = openCheckout({ planId, cycle });
        if (!opened) {
          // Plan not wired up in polarConfig.js → fall back to local for QA.
          setEntitlementLocal({ planId, cycle });
          nav.pop();
        }
        // openCheckout navigates away — no further action needed.
      } else {
        // Polar not configured (initial deploy) — keep local-only flow for testing.
        setEntitlementLocal({ planId, cycle });
        nav.pop();
      }
      setBusy(null);
    } catch (e) {
      console.error(e);
      setBusy(null);
    }
  };

  const tryFree = async (planId) => {
    setBusy(planId);
    try { startTrial({ planId }); setBusy(null); nav.pop(); }
    catch (e) { console.warn(e.message); setBusy(null); }
  };

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <AppHeader title={lang === 'ko' ? '플랜 선택' : 'Choose your plan'}/>
      <div style={{ padding: '0 16px 32px' }}>
        {/* Cycle toggle */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          {[
            { id: 'monthly', label_ko: '월간', label_en: 'Monthly' },
            { id: 'yearly',  label_ko: '연간', label_en: 'Yearly'  },
          ].map(c => (
            <button key={c.id} onClick={() => setCycle(c.id)}
              style={{
                flex: 1, padding: '10px 6px', borderRadius: 10,
                border: '1.5px solid ' + (cycle === c.id ? 'var(--listening)' : 'var(--line)'),
                background: cycle === c.id ? 'var(--listening-soft)' : 'var(--surface)',
                color: cycle === c.id ? 'var(--listening)' : 'var(--ink-2)',
                fontFamily: 'inherit', fontSize: 12, fontWeight: 700,
                cursor: 'pointer',
              }}>
              {lang === 'ko' ? c.label_ko : c.label_en}
            </button>
          ))}
        </div>

        {/* Currency toggle */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          {['KRW', 'USD'].map(cur => (
            <button key={cur} onClick={() => setCurrency(cur)}
              style={{
                flex: 1, padding: '8px 6px', borderRadius: 10,
                border: '1px solid ' + (currency === cur ? 'var(--ink-2)' : 'var(--line)'),
                background: currency === cur ? 'var(--surface-2)' : 'var(--surface)',
                color: currency === cur ? 'var(--ink)' : 'var(--ink-3)',
                fontFamily: 'inherit', fontSize: 11, fontWeight: 700,
                cursor: 'pointer',
              }}>
              {cur === 'KRW' ? '₩ KRW' : '$ USD'}
            </button>
          ))}
        </div>

        {/* Plan cards */}
        {PLANS.map(plan => {
          const isCurrent = ent.planId === plan.id;
          const monthlyKey = currency === 'USD' ? 'priceMonthlyUSD' : 'priceMonthlyKRW';
          const yearlyKey  = currency === 'USD' ? 'priceYearlyUSD'  : 'priceYearlyKRW';
          const displayed = cycle === 'yearly' ? plan[yearlyKey] : plan[monthlyKey];
          const total = cycle === 'yearly' ? plan[yearlyKey] : plan[monthlyKey];
          const isFree = plan.id === 'free';
          return (
            <div key={plan.id} style={{
              border: '1.5px solid ' + (plan.badge === 'best' ? 'var(--listening)' : 'var(--line)'),
              background: 'var(--surface-2)', borderRadius: 14,
              padding: 16, marginBottom: 10,
              position: 'relative',
            }}>
              {plan.badge === 'best' && (
                <div style={{
                  position: 'absolute', top: -10, right: 14,
                  background: 'var(--listening)', color: '#fff',
                  padding: '3px 10px', borderRadius: 999, fontSize: 10, fontWeight: 800,
                }}>
                  {lang === 'ko' ? '추천' : 'Best'}
                </div>
              )}
              {plan.badge === 'guaranteed' && (
                <div style={{
                  position: 'absolute', top: -10, right: 14,
                  background: 'var(--writing)', color: '#fff',
                  padding: '3px 10px', borderRadius: 999, fontSize: 10, fontWeight: 800,
                }}>
                  {lang === 'ko' ? '점수 보장' : 'Guaranteed'}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={{ fontSize: 17, fontWeight: 800 }}>
                  {lang === 'ko' ? plan.name_ko : plan.name_en}
                </div>
                <div>
                  {!isFree ? (
                    <>
                      <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink)' }}>
                        {fmt(displayed, currency)}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--ink-3)', marginLeft: 4 }}>
                        / {cycle === 'yearly'
                            ? (lang === 'ko' ? '년' : 'yr')
                            : (lang === 'ko' ? '월' : 'mo')}
                      </span>
                    </>
                  ) : (
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-3)' }}>
                      {lang === 'ko' ? '무료' : 'Free'}
                    </span>
                  )}
                </div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0' }}>
                {(lang === 'ko' ? plan.features_ko : plan.features_en).map((f, i) => (
                  <li key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 8,
                    fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.45, padding: '3px 0',
                  }}>
                    <span style={{ color: plan.badge === 'best' ? 'var(--listening)' : 'var(--success, #10B981)', flexShrink: 0 }}>
                      {Icon.check(13)}
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div style={{ marginTop: 12 }}>
                {isCurrent ? (
                  <div style={{ textAlign: 'center', padding: 10, background: 'var(--surface-3)',
                                borderRadius: 10, fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
                    {lang === 'ko' ? '현재 사용 중' : 'Current plan'}
                  </div>
                ) : isFree ? null : (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {plan.trialDays && (
                      <button onClick={() => tryFree(plan.id)} disabled={!!busy}
                        style={{
                          flex: 1, padding: 11, borderRadius: 10, border: '1px solid var(--line)',
                          background: 'var(--surface)', color: 'var(--ink)',
                          fontFamily: 'inherit', fontSize: 12, fontWeight: 700,
                          cursor: busy ? 'not-allowed' : 'pointer',
                        }}>
                        {lang === 'ko' ? `${plan.trialDays}일 무료` : `${plan.trialDays}d free`}
                      </button>
                    )}
                    <button onClick={() => purchase(plan.id)} disabled={!!busy}
                      style={{
                        flex: 1, padding: 11, borderRadius: 10, border: 0,
                        background: plan.badge === 'best' ? 'var(--listening)' : 'var(--ink)',
                        color: plan.badge === 'best' ? '#fff' : 'var(--bg)',
                        fontFamily: 'inherit', fontSize: 12, fontWeight: 700,
                        cursor: busy ? 'not-allowed' : 'pointer',
                      }}>
                      {busy === plan.id
                        ? '…'
                        : (lang === 'ko' ? '구독' : 'Subscribe')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Footer */}
        <div style={{ marginTop: 14, padding: 12, background: 'var(--surface-2)', borderRadius: 10,
                      fontSize: 10, color: 'var(--ink-3)', lineHeight: 1.6 }}>
          {lang === 'ko'
            ? <>
              · 모든 결제는 Apple App Store / Google Play를 통해 처리됩니다.<br/>
              · 자동 갱신은 만료 24시간 전부터 청구되며, 설정에서 언제든 취소할 수 있어요.<br/>
              · 모든 채점·피드백·발음 평가는 기기 내부에서 작동하며 외부 서버로 전송되지 않습니다.<br/>
              · 온디바이스 운영이라 운영비가 거의 없어 합리적인 가격을 유지할 수 있어요.
            </>
            : <>
              · All purchases are processed by Apple App Store / Google Play.<br/>
              · Auto-renew billed 24h before expiry; cancel anytime in Settings.<br/>
              · All grading and feedback runs on-device. Nothing is sent to a server.<br/>
              · On-device inference means near-zero ops cost — passed on as low pricing.
            </>}
        </div>

        {ent.planId !== 'free' && (
          <>
            <button onClick={openCustomerPortal}
              style={{
                marginTop: 14, width: '100%', padding: 12,
                border: 0, borderRadius: 10,
                background: 'var(--ink)', color: 'var(--bg)',
                fontFamily: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
              }}>
              {lang === 'ko' ? '결제 / 영수증 관리 (Polar)' : 'Manage billing (Polar)'}
            </button>
            <button onClick={() => { if (confirm(lang === 'ko' ? '로컬 구독 정보를 초기화하시겠어요? Polar에서 별도 취소도 필요해요.' : 'Reset local entitlement? You also need to cancel on Polar.')) cancelSubscription(); }}
              style={{
                marginTop: 8, width: '100%', padding: 11,
                border: '1px solid var(--line)', borderRadius: 10,
                background: 'transparent', color: 'var(--ink-3)',
                fontFamily: 'inherit', fontSize: 11, cursor: 'pointer',
              }}>
              {lang === 'ko' ? '로컬 구독 초기화' : 'Reset local entitlement'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
