/**
 * jobAgent.ts — Claude AI job enrichment.
 *
 * Takes raw jobs from the scraper and enriches them:
 * - Extracts contact email from description
 * - Normalizes skills list (removes duplicates, formats properly)
 * - Determines seniority level
 *
 * Uses claude-haiku-4-5 (fast + cheap) for batch processing.
 * Runs server-side only — ANTHROPIC_API_KEY is never exposed to browser.
 */

import Anthropic from '@anthropic-ai/sdk';
import type { Job } from '@/types';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// ─── Types ────────────────────────────────────────────────────────────────────

interface EnrichmentResult {
  skills: string[];
  email: string;
  seniorityLevel: 'senior' | 'mid' | 'junior' | 'unknown';
}

// ─── Enrich Single Job ────────────────────────────────────────────────────────

async function enrichJob(job: Job): Promise<Partial<Job>> {
  try {
    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: `You extract structured data from job descriptions.
Return ONLY valid JSON with no explanation, no markdown, no backticks.`,
      messages: [
        {
          role: 'user',
          content: `Job Title: ${job.title}
Company: ${job.company}
Description: ${job.description.slice(0, 2000)}
Existing tags: ${job.skills.join(', ')}

Return this exact JSON (no extras):
{
  "skills": ["up to 8 specific technical skills or technologies mentioned"],
  "email": "contact email if found in description, else empty string",
  "seniorityLevel": "senior or mid or junior or unknown"
}`,
        },
      ],
    });

    const text =
      response.content[0].type === 'text' ? response.content[0].text : '{}';

    const parsed: EnrichmentResult = JSON.parse(text.trim());

    return {
      skills: Array.isArray(parsed.skills) ? parsed.skills.slice(0, 8) : job.skills,
      email: typeof parsed.email === 'string' ? parsed.email : '',
      seniorityLevel: ['senior', 'mid', 'junior', 'unknown'].includes(
        parsed.seniorityLevel
      )
        ? parsed.seniorityLevel
        : 'unknown',
    };
  } catch (err) {
    console.warn(`[agent] Failed to enrich job ${job.id}:`, err);
    return {};
  }
}

// ─── Batch Enrichment ─────────────────────────────────────────────────────────

/**
 * Enriches jobs in batches to avoid rate limits.
 * Processes BATCH_SIZE jobs concurrently, then waits DELAY_MS between batches.
 */
export async function enrichJobs(jobs: Job[]): Promise<Job[]> {
  const BATCH_SIZE = 5;
  const DELAY_MS = 1000;
  const enriched: Job[] = [];

  console.log(`[agent] Enriching ${jobs.length} jobs with Claude...`);

  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    const batch = jobs.slice(i, i + BATCH_SIZE);

    const results = await Promise.allSettled(
      batch.map((job) => enrichJob(job))
    );

    results.forEach((result, idx) => {
      const job = batch[idx];
      if (result.status === 'fulfilled') {
        enriched.push({ ...job, ...result.value });
      } else {
        enriched.push(job); // keep original if enrichment failed
      }
    });

    const progress = Math.min(i + BATCH_SIZE, jobs.length);
    console.log(`[agent] Enriched ${progress}/${jobs.length}`);

    // Rate limit delay between batches
    if (i + BATCH_SIZE < jobs.length) {
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }

  return enriched;
}
