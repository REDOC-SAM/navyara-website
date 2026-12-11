# PRD: Navyara storefront, Phase 1

| | |
| --- | --- |
| **Status** | In build |
| **Owner** | Product: REDOC-SAM |
| **Last updated** | 2026-12-11 |
| **Related** | [Personas](personas.md) · [Success metrics](success-metrics.md) · [Roadmap](roadmap.md) · [ADRs](adr/) |

## 1. Problem

Navyara sells affordable anti-tarnish jewellery across India through Instagram
([@navyara.jewels](https://www.instagram.com/navyara.jewels/)). The shop is new (about 36 posts at
the time of writing), and the catalogue only exists as a feed of Reels.

- **Shoppers** can't easily see what's available, what it costs, or whether it's sold out. Each
  question becomes a DM.
- **The owner** answers the same price and stock questions by hand. There is nowhere to point people
  to that is always up to date.
- **The brand** has no address of its own to put on packaging, ads or a bio link.

## 2. Goals

1. Give every piece a page with photos, price and availability, shareable as a link.
2. Turn interest into a WhatsApp conversation in one tap, with the piece already named.
3. Let the owner keep prices and stock current from a phone, without a developer.
4. Build on a foundation that can take customer accounts and online payments later
   without a rewrite.

## 3. Non-goals (Phase 1)

- An online cart or checkout. Payment stays in WhatsApp (see [ADR 0002](adr/0002-whatsapp-before-payments.md)).
- Customer accounts, wishlists or order history.
- Inventory counts. Availability is in stock, sold out or hidden.
- Multiple admins with different permissions.

## 4. Users

See [personas.md](personas.md): **Priya, the shopper** (mobile, comes from Instagram) and
**the owner** (runs the shop alone, from a phone).

## 5. Requirements

### Shopper

| # | Requirement | Priority |
| --- | --- | --- |
| S1 | Browse all visible pieces, newest and featured first | Must |
| S2 | Filter by category without a page reload | Must |
| S3 | Product page: photos, price, sale price, availability, description | Must |
| S4 | "Order on WhatsApp" opens the chat with the piece's name, price and link already typed | Must |
| S5 | On desktop, show the number with options for the WhatsApp app or WhatsApp Web | Must |
| S6 | Sold-out pieces stay visible but can't be ordered | Should |
| S7 | Shop policies (prepaid only, no returns, pan-India) visible before ordering | Must |
| S8 | Pages load fast on 4G, and links preview well when shared | Should |

### Owner (admin)

| # | Requirement | Priority |
| --- | --- | --- |
| A1 | Secure sign-in with two-factor | Must |
| A2 | Add a piece with up to 8 photos | Must |
| A3 | Change price and availability from the list in one step | Must |
| A4 | Edit or delete any piece | Must |
| A5 | Changes appear on the shop immediately | Must |
| A6 | Reset a forgotten password by email | Should |

### Non-functional

- **Security:** see [SECURITY.md](../SECURITY.md). Data access is enforced by the database, not only
  by the app.
- **Accessibility:** keyboard reachable, labelled inputs, and motion that respects "reduce motion".
- **Cost:** runs on free tiers (Vercel Hobby, Supabase Free) until traffic justifies paying.

## 6. Success metrics

See [success-metrics.md](success-metrics.md). The headline measure is **WhatsApp order starts per
week**.

## 7. Risks

| Risk | Mitigation |
| --- | --- |
| Owner finds the admin hard to use | Phone-first admin, inline edits, a short walkthrough at handover |
| Stale stock leads to disappointed buyers | Sold-out takes one tap; the owner confirms in chat before payment |
| Account takeover of the admin | Two-factor is mandatory and enforced by the database |
| Free-tier limits | Usage reviewed monthly; both platforms upgrade without migration |
| Photos from Instagram look poor on a large screen | Ask for originals; the admin resizes uploads |

## 8. Open questions

- Shipping charges and delivery times to show on product pages.
- Domain: `navyara.com` or `navyara.in` (availability to check).
- Whether to add online payment in Phase 3, or keep WhatsApp, depending on order volume.
