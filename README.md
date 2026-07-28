# Flat Ledger — Expense Tracker

A mobile-first web app for four flatmates to log, split, and settle shared living expenses.

## Stack

- **Next.js 16** (App Router)
- **Tailwind CSS 4**
- **Supabase** (PostgreSQL)
- **Vercel** (deployment)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.local` and update passphrases before deploying:

```env
NEXT_PUBLIC_SUPABASE_URL=https://kokkwwxadfenwmhrfcea.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_key
SESSION_SECRET=change-this-to-a-long-random-string

PASSPHRASE_HASEEB=your-admin-passphrase
PASSPHRASE_MUDASSIR=your-passphrase
PASSPHRASE_ADEEL=your-passphrase
PASSPHRASE_TALHA=your-passphrase
```

### 3. Create database tables

Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/kokkwwxadfenwmhrfcea/sql) and run the contents of:

```
supabase/schema.sql
```

This creates users, expenses, splits, balance transactions, and seeds the four flatmates.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Users & roles

| Name     | Role   | Default passphrase (dev) |
|----------|--------|--------------------------|
| Haseeb   | Admin  | `haseeb-admin-2026`      |
| Mudassir | Member | `mudassir-flat-2026`     |
| Adeel    | Member | `adeel-flat-2026`        |
| Talha    | Member | `talha-flat-2026`        |

**Change all passphrases before production.**

## Features

- Passphrase login per flatmate
- Date-grouped expense ledger (all users)
- Admin-only expense creation with equal split across selected members
- Independent balance pool per user
- Admin actions: add/deduct balance, cash entries, settle debt from pool
- Members: view-only ledger and personal balances

## Deploy to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add the same environment variables from `.env.local`
4. Deploy

## Project structure

```
src/
  app/
    api/          # Auth, expenses, balances
    dashboard/    # Main app
    login/        # Passphrase login
  components/     # UI components
  lib/            # Supabase, auth, data layer
supabase/
  schema.sql      # Database setup
```
