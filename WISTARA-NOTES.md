# WISTARA FINANCE — project notes

This repository is a customized fork of Coinvane (AGPL-3.0-or-later). Keep the upstream LICENSE and NOTICE files, and publish source changes under the same AGPL terms when distributing/network-hosting the modified application.

## Initial WISTARA customizations in this working copy
- User-facing app title/brand changed to WISTARA FINANCE in the main shell, sign-in, lock screen, browser title, and PWA manifest.
- HTML language set to Indonesian (`id`).
- Default currency changed to IDR with Indonesian number formatting and no fractional rupiah.
- New-user database defaults changed to IDR and `Asia/Jakarta`.
- Existing rows that still have the untouched upstream defaults (`USD` / `UTC`) are migrated to `IDR` / `Asia/Jakarta`.

## Important architecture note
The current upstream application is a full-stack Docker Compose application:
- React + Vite frontend
- Fastify/Node.js backend
- MariaDB database
- Redis queue/worker
- Local filesystem volume for receipt attachments

It is not a Vercel-only static app and it does not currently use Supabase. Do not deploy only the frontend and expect transactions/authentication to work. The backend, MariaDB, Redis, and attachment storage need a compatible hosted setup, or they must be deliberately migrated first.

## Planned WISTARA business workflow (not implemented in this initial customization)
- Customer service transactions separated from personal transfers.
- Source account, destination details, service type, customer, principal amount, service fee, and profit tracked independently.
- Account balance changes recorded atomically with the transaction.
- Receipt image stored in durable cloud object storage, not a temporary/local container filesystem.
- Daily opening/closing balance and daily/monthly profit reports.

Do not treat these planned items as complete until implemented and tested end-to-end.
