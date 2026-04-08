# Tech Stack Reference

## Core

| Package | Version | Role |
|---------|---------|------|
| next | 16.2.2 | Framework — App Router, Turbopack default |
| react | 19.2.4 | UI |
| typescript | ^5 | Type safety |
| tailwindcss | ^4 | Styling |

## AI & Data

| Package | Version | Role |
|---------|---------|------|
| @anthropic-ai/sdk | latest | Claude API — job parsing/enrichment |
| exceljs | latest | Write/read .xlsx files |
| node-cron | latest | 12-hour cron scheduler |
| recharts | latest | Dashboard charts |

## Next.js 16 Key Changes

- **Turbopack is the default** — `npm run dev` uses Turbopack, no flag needed
- **Server Actions stable** — no experimental flag needed
- **React 19** — use `useActionState` instead of `useFormState`
- **Route Handlers** — `app/api/*/route.ts` exports `GET`, `POST`, etc.
- **`'use client'`** — required for any component using hooks, browser APIs, recharts

## Job Data Sources

| Source | URL | Auth | Type |
|--------|-----|------|------|
| Remotive | `https://remotive.com/api/remote-jobs` | None | JSON API |
| Remotive (category) | `?category=software-dev&limit=100` | None | JSON API |

## Important Patterns

### Server-only API key (never expose to client)
```typescript
// lib/jobAgent.ts — runs only on server
import Anthropic from '@anthropic-ai/sdk';
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
```

### Route Handler (Next.js 16)
```typescript
// app/api/jobs/route.ts
import { NextResponse } from 'next/server';
export async function GET() {
  return NextResponse.json({ jobs: [] });
}
```

### Server Action (Next.js 16)
```typescript
// app/actions.ts
'use server';
export async function triggerSync() {
  // runs on server
}
```
