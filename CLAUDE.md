# CLAUDE.md — Job Hunt AI Agent

> Automatically read by Claude Code every session.
> Tells Claude what the project is, how to code, and which SOPs to follow.

---

## Project Overview

**Remote IT Job Hunter Agent** — An autonomous AI agent that:
1. Scrapes global remote IT jobs every 12 hours (Remotive API + others)
2. Uses Claude AI to parse and enrich job data (skills, email, category)
3. Saves all results to Excel files in `/data/`
4. Shows a Next.js 16 dashboard with analytics and searchable job table

---

## Tech Stack

- **Framework:** Next.js 16.2.2 (App Router, Turbopack default, Server Actions)
- **Language:** TypeScript strict mode
- **Styling:** Tailwind CSS v4
- **AI:** Anthropic Claude API (`@anthropic-ai/sdk`) — job parsing & enrichment
- **Storage:** ExcelJS — `.xlsx` files in `/data/` folder
- **Scheduler:** node-cron — 12-hour interval via custom server (`server.ts`)
- **Charts:** Recharts — analytics dashboard
- **Job Sources:** Remotive API (free, no auth), expandable to others

See `_context/tech-stack.md` for full details.

---

## Folder Structure

```
app/
  page.tsx                  ← Dashboard (stats + charts)
  jobs/page.tsx             ← Full job table with search/filter
  api/
    jobs/route.ts           ← GET /api/jobs — list all saved jobs
    sync/route.ts           ← POST /api/sync — trigger manual sync
    export/route.ts         ← GET /api/export — download latest Excel
lib/
  jobScraper.ts             ← Fetch jobs from Remotive + other APIs
  jobAgent.ts               ← Claude AI: parse/enrich job data
  excelStore.ts             ← Read/write Excel files
  scheduler.ts              ← node-cron 12-hour job
components/
  StatsCards.tsx            ← KPI cards (total jobs, companies, etc.)
  JobsTable.tsx             ← Searchable/filterable job list
  SkillsChart.tsx           ← Bar chart of top skills
  SyncStatus.tsx            ← Last sync time + next sync countdown
data/                       ← Excel files stored here (gitignored)
server.ts                   ← Custom Next.js server with cron
```

---

## Coding Standards

- TypeScript strict — no `any`, always define interfaces
- Functional React components + hooks only
- Server Components by default; add `'use client'` only when needed (charts, interactivity)
- API routes in `app/api/*/route.ts` using Next.js 16 Route Handlers
- Server Actions for form submissions
- Environment vars in `.env.local` — never expose API key to client

---

## Environment Variables

```bash
# .env.local
ANTHROPIC_API_KEY=sk-ant-...     # Claude API key (server-side only)
```

---

## Key Commands

```bash
npm run dev          # Start with Turbopack (Next.js 16 default)
npm run build        # Production build
npm run server       # Start custom server with cron scheduler
npm run lint         # ESLint check
```

---

## Context Files

- `_context/tech-stack.md` — Full stack details + package versions
- `_context/api-reference.md` — Job source APIs + Claude enrichment patterns
- `_context/data-schema.md` — Excel sheet columns and Job TypeScript interface
- `_sop/adding-job-sources.md` — How to add new job boards
- `_sop/debugging.md` — Debug workflow
