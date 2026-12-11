# 0002. WhatsApp ordering before online payments

**Status:** Accepted · 2026-12-11

## Context

Customers already buy by messaging the shop. The owner has no registered business or merchant
account. A full checkout means a payment gateway, KYC, policy pages, order management and refunds.

## Decision

Phase 1 has **no cart or checkout**. Each product has an "Order on WhatsApp" button that opens a chat
with the piece's name, price and link filled in. The owner confirms stock and shares payment details
(UPI) in the chat.

- **Phones:** `wa.me` link straight into the app.
- **Desktop:** a dialog with the number (copyable), the desktop app (`whatsapp://`), and WhatsApp Web.

## Why

- **It matches current behaviour.** No new habit for customers or the owner.
- **No gateway onboarding.** We can launch in days, not weeks.
- **Trust.** A new brand gets a human conversation before payment.
- **Lower risk.** No card or payment data touches our systems.

## Consequences

- Orders aren't recorded on the site, so conversion is measured by `order_start` clicks
  ([success metrics](../success-metrics.md)), not by sales.
- Manual handling limits volume. Phase 3 adds Razorpay when that becomes the bottleneck
  ([roadmap](../roadmap.md)).
- The prepaid-only policy is shown on every product page, so it's clear before the chat.
