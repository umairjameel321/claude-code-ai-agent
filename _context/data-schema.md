# Data Schema

## Job Interface (TypeScript)

```typescript
interface Job {
  id: string;               // Unique ID from source
  title: string;            // Job title
  company: string;          // Company name
  url: string;              // Job posting link
  email: string;            // Contact email (extracted by AI, may be empty)
  location: string;         // e.g. "Worldwide", "US Only"
  category: string;         // e.g. "Software Development", "DevOps"
  skills: string[];         // Extracted by Claude AI, e.g. ["React", "TypeScript"]
  salary: string;           // Salary range if mentioned, else ""
  description: string;      // Full job description
  postedAt: string;         // ISO date string from source
  scrapedAt: string;        // ISO date string when we scraped it
  source: string;           // "remotive" | "weworkremotely" | etc.
}
```

## Excel Sheet Columns

| Column | Field | Example |
|--------|-------|---------|
| A | id | remotive-123456 |
| B | title | Senior Frontend Engineer |
| C | company | Acme Corp |
| D | url | https://remotive.com/job/123 |
| E | email | jobs@acme.com |
| F | location | Worldwide |
| G | category | Software Development |
| H | skills | React, TypeScript, Node.js |
| I | salary | $120k - $160k |
| J | description | (full text) |
| K | postedAt | 2026-04-06T10:00:00Z |
| L | scrapedAt | 2026-04-06T12:00:00Z |
| M | source | remotive |

## Excel File Naming

- One file per sync: `data/jobs-YYYY-MM-DD-HH.xlsx`
- Latest symlink: `data/latest.xlsx`
- Summary index: `data/index.json` — metadata of all sync runs
