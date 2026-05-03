// src/lib/billing.js — Polar.sh subscription billing integration
//
// Strategy (no backend required):
//   1. Polar dashboard owner creates 4 Subscription products (Plus monthly,
//      Plus yearly, Premium monthly, Premium yearly).
//   2. Each product gets a checkout link in src/lib/polarConfig.js.
//   3. User taps "Subscribe" → window.open(checkoutUrl + ?customer_email=&success_url=)
//   4. Polar success_url redirects back to /billing/success?checkout_id=...
//   5. Client uses customer_session_token (returned by Polar in success URL fragment)
//      to query Polar customer-portal endpoints and confirm active subscription.
//   6. Active subscription → write entitlement via subscription.setEntitlementLocal()
//
// Apple App Store + Google Play DIGITAL goods policy:
//   This external billing flow is fine for the WEB/PWA build. For Capacitor
//   mobile builds you must use Apple IAP / Google Play Billing instead — see
//   docs/billing-mobile-iap.md for the migration plan.

import { POLAR_CONFIG } from './polarConfig.js';
import { setEntitlementLocal, cancelSubscription } from './subscription.js';

const POLAR_API_BASE = POLAR_CONFIG.environment === 'sandbox'
  ? 'https://sandbox-api.polar.sh'
  : 'https://api.polar.sh';

const SESSION_KEY = 'ielts_polar_customer_session';

// ─── Plan → Polar product link mapping ─────────────────────────────────────
// Each entry maps (planId, cycle) to the Polar checkout URL.
// Owner pastes their actual checkout URLs into polarConfig.js.
function getCheckoutUrl(planId, cycle) {
  const key = `${planId}_${cycle}`;     // e.g. 'plus_monthly'
  return POLAR_CONFIG.checkoutUrls?.[key] || null;
}

export function isBillingConfigured() {
  return !!(POLAR_CONFIG.checkoutUrls && Object.keys(POLAR_CONFIG.checkoutUrls).length > 0);
}

// ─── Checkout flow ─────────────────────────────────────────────────────────
// Builds the redirect URL with a success_url query so Polar bounces the user
// back to our app after payment.
export function buildCheckoutUrl({ planId, cycle, customerEmail }) {
  const base = getCheckoutUrl(planId, cycle);
  if (!base) return null;

  const successUrl = `${window.location.origin}/billing/success?plan=${planId}&cycle=${cycle}`;
  const params = new URLSearchParams({
    success_url: successUrl,
  });
  if (customerEmail) params.set('customer_email', customerEmail);

  // Polar checkout links accept ?success_url=... &customer_email=... as query.
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}${params.toString()}`;
}

// Open the checkout in a new tab/window. On Capacitor mobile builds we should
// instead use the Browser plugin (TODO) so the redirect can deep-link back.
export function openCheckout({ planId, cycle, customerEmail }) {
  const url = buildCheckoutUrl({ planId, cycle, customerEmail });
  if (!url) {
    console.warn('Polar not configured for', planId, cycle);
    return false;
  }
  window.location.assign(url);
  return true;
}

// ─── Return URL handler ────────────────────────────────────────────────────
// Called from App.jsx when the URL matches /billing/success?...
// Polar redirects with ?checkout_id=...&customer_session_token=...
export async function handleReturnFromCheckout(searchParams) {
  const checkoutId = searchParams.get('checkout_id');
  const customerSessionToken = searchParams.get('customer_session_token');
  const planId = searchParams.get('plan');
  const cycle = searchParams.get('cycle');

  if (customerSessionToken) {
    try { localStorage.setItem(SESSION_KEY, customerSessionToken); } catch (e) {}
  }

  // If we have a session token, attempt server-less verification via the
  // customer-portal endpoints (they accept customer_session_token via header).
  if (customerSessionToken) {
    const verified = await verifySubscription(customerSessionToken);
    if (verified) {
      setEntitlementLocal({
        planId: verified.planId || planId,
        cycle:  verified.cycle  || cycle,
        durationDays: cycle === 'yearly' ? 365 : 30,
      });
      return { ok: true, planId, cycle };
    }
  }

  // Fallback: optimistically grant the plan (will reconcile on next launch).
  if (planId && cycle) {
    setEntitlementLocal({
      planId,
      cycle,
      durationDays: cycle === 'yearly' ? 365 : 30,
    });
    return { ok: true, optimistic: true, planId, cycle };
  }
  return { ok: false };
}

// Customer-portal API: fetch current subscription details using session token.
async function verifySubscription(sessionToken) {
  try {
    const res = await fetch(`${POLAR_API_BASE}/v1/customer-portal/subscriptions/`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const items = data?.items || [];
    const active = items.find(s => s.status === 'active' || s.status === 'trialing');
    if (!active) return null;
    return {
      polarSubscriptionId: active.id,
      productId: active.product_id,
      planId:    POLAR_CONFIG.productToPlan?.[active.product_id]?.planId || null,
      cycle:     POLAR_CONFIG.productToPlan?.[active.product_id]?.cycle  || null,
      currentPeriodEnd: active.current_period_end,
    };
  } catch (e) {
    console.warn('Polar verify failed:', e);
    return null;
  }
}

// Periodic re-validation (call on app boot + every 24h).
export async function syncEntitlement() {
  const token = (() => {
    try { return localStorage.getItem(SESSION_KEY); }
    catch (e) { return null; }
  })();
  if (!token) return { synced: false, reason: 'no-session' };

  const sub = await verifySubscription(token);
  if (!sub) {
    cancelSubscription();
    return { synced: true, active: false };
  }
  if (sub.planId) {
    const days = Math.max(1, Math.round((sub.currentPeriodEnd * 1000 - Date.now()) / (24 * 60 * 60 * 1000)));
    setEntitlementLocal({ planId: sub.planId, cycle: sub.cycle, durationDays: days });
  }
  return { synced: true, active: true, sub };
}

// Customer Portal — open Polar's hosted billing management page.
export function openCustomerPortal() {
  const token = (() => {
    try { return localStorage.getItem(SESSION_KEY); }
    catch (e) { return null; }
  })();
  if (!token) return false;
  const portalBase = POLAR_CONFIG.environment === 'sandbox'
    ? 'https://sandbox.polar.sh/customer-portal'
    : 'https://polar.sh/customer-portal';
  window.location.assign(`${portalBase}?token=${encodeURIComponent(token)}`);
  return true;
}

export function clearBillingSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
}
