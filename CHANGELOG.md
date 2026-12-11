# Changelog

All notable changes are recorded here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow the
[roadmap](docs/roadmap.md) phases.

## [Unreleased]

### Changed
- Analytics dashboard is easier to read: the daily chart has a numbered scale, counts on each bar for 7-day views, and a line showing the tapped or hovered day's visitors, product views and order clicks (works on phones). Stat cards explain themselves on screen.

### Security
- "Download catalogue" button in admin: saves every product (hidden ones included) as a spreadsheet, as a backup.
- Visitor stats can no longer be flooded: the database caps them at 300 events per visitor and 20,000 per day site-wide, ignores backdated timestamps, and deletes events older than 13 months automatically.

### Added
- Desktop 3D hero: a scroll tour of a gold chain on a velvet bust, a diamond ring and a bangle, with studio lighting. Phones keep the drawn hero.

### Changed
- Phones now see a short rendered video of the 3D jewellery tour instead of the 2D line drawing; anime.js removed.
- Shop redesigned in a warm Indian fine-jewellery style: sage-silk banners, serif and script type, champagne gold. New hero flat-lay that draws itself in (anime.js), Shop by category (arch tiles), Shop by price, Handpicked, a promise strip, and a restyled product page.
- Pages now run in Mumbai (`bom1`), next to the database: 5-8x faster.

### Added
- Anonymous first-party analytics: page views, product views, viewing time, order clicks (by channel), category filters, Instagram clicks. No cookies; honours Do Not Track and Global Privacy Control.
- Admin analytics dashboard at `/admin/analytics`: totals, daily trend, per-product views, viewing time and order rate, "looked at, not ordered", "hidden gems", products viewed together, traffic sources, devices, and CSV export.

## [0.1.0] - 2026-12-11

Phase 1 foundation: WhatsApp catalogue.

### Added
- Shop: home page, category filter, product pages with photo gallery.
- WhatsApp ordering: opens WhatsApp directly on phones, and offers the number, the desktop app or
  WhatsApp Web on desktop.
- Admin at `/admin`: add, edit and delete products with photos, plus quick price and stock edits.
- Supabase Auth for admins: invite-only, mandatory two-factor, password reset by email.
- Row Level Security policies for products, profiles and photo storage.
- Zod validation for every form, server action and environment variable.
- Content Security Policy with per-request nonces, and security headers.
- Upload checks by file content.
- Read-only demo mode when Supabase isn't configured.
- CI (lint, type-check, tests, build, audit), CodeQL and Dependabot.
- Product docs: PRD, personas, success metrics, roadmap and architecture decision records.
