// src/lib/polarConfig.js — Polar.sh integration config
//
// EDIT THIS FILE after creating your Polar products.
// See docs/polar-setup.md for the dashboard walkthrough.
//
// 1) Create a NEW organization on https://polar.sh dedicated to this app
//    (recommended — keep separate from any other Polar org you already run).
// 2) Inside that org, create 4 Subscription products:
//      Plus monthly,    Plus yearly,
//      Premium monthly, Premium yearly
// 3) On each product page, click "Checkout Link" → copy the buy.polar.sh URL.
// 4) Paste those URLs into checkoutUrls below.
// 5) Copy each product's UUID from the dashboard into productToPlan
//    (used to map polar webhook / customer-portal data back to our planId).

export const POLAR_CONFIG = {
  // 'sandbox' for testing, 'production' for live billing.
  environment: 'sandbox',

  // The Polar organization slug that owns these products.
  // Each organization on Polar has its own products/customers/finance/Stripe
  // — keep this app's org separate from any other Polar org you operate
  // (e.g. UtopiAI). Same Polar login can manage multiple orgs.
  organizationSlug: 'ielts-prep',           // e.g. 'ielts-prep' (URL-safe)

  // (Optional) Polar organization UUID — only needed if you call server APIs
  // that require it. Checkout links and customer-portal verification do NOT need it.
  organizationId: null,

  // Public-facing checkout URLs. These are FROM the Polar product dashboard
  // and are safe to ship to clients (they enforce their own product validation).
  // Format: 'planId_cycle' → 'https://buy.polar.sh/polar_xxx_yyy'
  checkoutUrls: {
    // ── Fill in after creating products in Polar dashboard ──
    // 'plus_monthly':    'https://buy.polar.sh/polar_xxx',
    // 'plus_yearly':     'https://buy.polar.sh/polar_xxx',
    // 'premium_monthly': 'https://buy.polar.sh/polar_xxx',
    // 'premium_yearly':  'https://buy.polar.sh/polar_xxx',
  },

  // Reverse map: Polar product UUID → our (planId, cycle).
  // Used by syncEntitlement() to translate a returned subscription back to a plan.
  productToPlan: {
    // ── Fill in after creating products ──
    // 'polar_product_uuid_1': { planId: 'plus',    cycle: 'monthly' },
    // 'polar_product_uuid_2': { planId: 'plus',    cycle: 'yearly'  },
    // 'polar_product_uuid_3': { planId: 'premium', cycle: 'monthly' },
    // 'polar_product_uuid_4': { planId: 'premium', cycle: 'yearly'  },
  },

  // (Web build only) Where Polar should redirect after successful payment.
  // For Capacitor mobile build, replace with custom-scheme deep link.
  successPath: '/billing/success',
  cancelPath:  '/billing/cancel',
};
