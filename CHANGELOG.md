# Changelog

All notable changes are recorded here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow the
[roadmap](docs/roadmap.md) phases.

## [Unreleased]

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
