# SOP: Adding a New Job Source

## Steps

1. **Check `_context/api-reference.md`** — understand the existing pattern
2. **Read `lib/jobScraper.ts`** — see the `fetchRemotiveJobs()` function as reference
3. **Add a new fetch function** that returns `RawJob[]`
4. **Map to the `Job` interface** — see `_context/data-schema.md`
5. **Add to `fetchAllJobs()`** — merge arrays with `Promise.allSettled`
6. **Test**: trigger a manual sync via POST `/api/sync`
7. **Update `_context/api-reference.md`** with the new source

## Rules
- Use `Promise.allSettled` — one failing source should not break others
- Strip HTML from descriptions before passing to Claude
- Always set `source` field so jobs are traceable
- Log errors but don't throw — the agent must keep running
