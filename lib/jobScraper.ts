/**
 * jobScraper.ts — Fetches remote IT jobs from external APIs.
 *
 * Currently sources:
 *   1. Remotive API — free, no auth, JSON
 *
 * To add a new source, see _sop/adding-job-sources.md
 */

import type { Job } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category: string;
  tags: string[];
  job_type: string;
  publication_date: string;
  candidate_required_location: string;
  salary: string;
  description: string;
}

interface RemotiveResponse {
  'job-count': number;
  jobs: RemotiveJob[];
}

// ─── HTML Stripper ────────────────────────────────────────────────────────────

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── Remotive Source ──────────────────────────────────────────────────────────

const REMOTIVE_CATEGORIES = [
  'software-dev',
  'devops-sysadmin',
  'data',
  'qa',
];

async function fetchRemotiveJobs(): Promise<Job[]> {
  const allJobs: Job[] = [];

  for (const category of REMOTIVE_CATEGORIES) {
    try {
      const url = `https://remotive.com/api/remote-jobs?category=${category}&limit=50`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'JobHunterAgent/1.0' },
        next: { revalidate: 0 },
      });

      if (!res.ok) {
        console.warn(`[scraper] Remotive ${category} returned ${res.status}`);
        continue;
      }

      const data: RemotiveResponse = await res.json();

      const jobs: Job[] = data.jobs.map((j) => ({
        id: `remotive-${j.id}`,
        title: j.title,
        company: j.company_name,
        url: j.url,
        email: '',                             // filled by Claude agent
        location: j.candidate_required_location || 'Worldwide',
        category: j.category,
        skills: j.tags.slice(0, 10),          // raw tags, enriched by Claude
        salary: j.salary || '',
        description: stripHtml(j.description).slice(0, 3000),
        postedAt: j.publication_date,
        scrapedAt: new Date().toISOString(),
        source: 'remotive',
        seniorityLevel: 'unknown',            // filled by Claude agent
      }));

      allJobs.push(...jobs);
      console.log(`[scraper] Remotive ${category}: ${jobs.length} jobs`);
    } catch (err) {
      console.error(`[scraper] Failed to fetch remotive/${category}:`, err);
    }
  }

  return allJobs;
}

// ─── Main Entry Point ─────────────────────────────────────────────────────────

export async function fetchAllJobs(): Promise<Job[]> {
  console.log('[scraper] Starting job fetch...');

  const results = await Promise.allSettled([
    fetchRemotiveJobs(),
    // Add more sources here: fetchWeWorkRemotelyJobs(), etc.
  ]);

  const jobs: Job[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      jobs.push(...result.value);
    } else {
      console.error('[scraper] A source failed:', result.reason);
    }
  }

  // Deduplicate by id
  const seen = new Set<string>();
  const unique = jobs.filter((j) => {
    if (seen.has(j.id)) return false;
    seen.add(j.id);
    return true;
  });

  console.log(`[scraper] Total unique jobs: ${unique.length}`);
  return unique;
}
