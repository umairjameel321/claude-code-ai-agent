/**
 * scheduler.ts — 12-hour cron job that runs the full sync pipeline.
 *
 * Called from server.ts (custom Next.js server).
 * Pipeline: fetch jobs → enrich with Claude → save to Excel → update index
 */

import cron from 'node-cron';
import { fetchAllJobs } from './jobScraper';
import { enrichJobs } from './jobAgent';
import { saveJobsToExcel, createSyncRun, completeSyncRun } from './excelStore';

// ─── Sync Pipeline ────────────────────────────────────────────────────────────

export async function runSyncPipeline(): Promise<{
  jobsFound: number;
  jobsSaved: number;
  excelFile: string;
}> {
  const run = createSyncRun();
  console.log(`\n[sync] Starting pipeline — run ${run.id}`);

  try {
    // Step 1: Fetch raw jobs
    const rawJobs = await fetchAllJobs();
    console.log(`[sync] Fetched ${rawJobs.length} raw jobs`);

    // Step 2: Enrich with Claude AI
    const enrichedJobs = await enrichJobs(rawJobs);
    console.log(`[sync] Enriched ${enrichedJobs.length} jobs`);

    // Step 3: Save to Excel
    const excelFile = await saveJobsToExcel(enrichedJobs, run.id);

    // Step 4: Update sync index
    const nextSync = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
    completeSyncRun(
      run.id,
      {
        status: 'completed',
        completedAt: new Date().toISOString(),
        jobsFound: rawJobs.length,
        jobsSaved: enrichedJobs.length,
        excelFile,
      },
      nextSync
    );

    console.log(`[sync] ✅ Done — ${enrichedJobs.length} jobs saved to ${excelFile}`);
    return { jobsFound: rawJobs.length, jobsSaved: enrichedJobs.length, excelFile };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error('[sync] ❌ Pipeline failed:', error);

    completeSyncRun(
      run.id,
      { status: 'failed', completedAt: new Date().toISOString(), error },
      new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
    );

    throw err;
  }
}

// ─── Cron Schedule ────────────────────────────────────────────────────────────

/**
 * Starts the 12-hour cron schedule.
 * Runs at 8:00 AM and 8:00 PM every day.
 * Also triggers an initial run on startup after 5 seconds.
 */
export function startScheduler() {
  console.log('[scheduler] Starting — runs at 08:00 and 20:00 every day');

  // 12-hour schedule: 8am and 8pm
  cron.schedule('0 8,20 * * *', async () => {
    console.log('[scheduler] Cron triggered');
    try {
      await runSyncPipeline();
    } catch {
      console.error('[scheduler] Cron run failed (see above)');
    }
  });

  // Run once shortly after startup so data is available immediately
  setTimeout(async () => {
    console.log('[scheduler] Running initial sync on startup...');
    try {
      await runSyncPipeline();
    } catch {
      console.error('[scheduler] Initial sync failed (see above)');
    }
  }, 5000);
}
