# API Reference

## Remotive API

### Fetch all remote software jobs
```
GET https://remotive.com/api/remote-jobs?category=software-dev&limit=100
```

### Response shape
```json
{
  "job-count": 100,
  "jobs": [
    {
      "id": 2012345,
      "url": "https://remotive.com/remote-jobs/software-dev/engineer-123",
      "title": "Senior Backend Engineer",
      "company_name": "Acme Corp",
      "company_logo": "https://...",
      "category": "Software Development",
      "tags": ["python", "django", "postgresql"],
      "job_type": "full_time",
      "publication_date": "2026-04-05T10:00:00",
      "candidate_required_location": "Worldwide",
      "salary": "$120,000 - $160,000",
      "description": "<html>...</html>"
    }
  ]
}
```

### Available categories
- `software-dev` — Software Development
- `devops-sysadmin` — DevOps / Sysadmin
- `data` — Data Science
- `qa` — QA & Testing
- `product` — Product Management

---

## Claude AI Job Enrichment Pattern

```typescript
// Used in lib/jobAgent.ts
const response = await client.messages.create({
  model: 'claude-haiku-4-5-20251001',  // Use Haiku — fast + cheap for batch
  max_tokens: 512,
  system: `Extract structured info from this job description. 
           Return ONLY valid JSON, no explanation.`,
  messages: [{
    role: 'user',
    content: `Job: ${job.title} at ${job.company}
Description: ${job.description.slice(0, 2000)}

Extract:
{
  "skills": ["skill1", "skill2"],  // top 8 tech skills mentioned
  "email": "contact@company.com",  // if found, else ""
  "seniorityLevel": "senior|mid|junior|unknown"
}`
  }]
});
```

---

## Internal API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/jobs` | List all jobs from latest sync |
| GET | `/api/jobs?search=react&category=software` | Filtered jobs |
| POST | `/api/sync` | Trigger manual sync immediately |
| GET | `/api/export` | Download latest Excel file |
| GET | `/api/status` | Sync status + last/next run times |
