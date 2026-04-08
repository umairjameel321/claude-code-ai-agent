# /add-job-source — Add a New Job Board

When invoked, ask:
1. Job board name (e.g. "WeWorkRemotely")
2. API endpoint or scrape URL
3. Authentication needed? (yes/no)
4. Response format (JSON/HTML)

Then:
1. Read `_context/api-reference.md` for the existing pattern
2. Read `lib/jobScraper.ts` to see existing sources
3. Add a new fetch function following the same interface
4. Update `lib/jobScraper.ts` to include the new source in `fetchAllJobs()`
5. Update `_context/api-reference.md` with the new source
