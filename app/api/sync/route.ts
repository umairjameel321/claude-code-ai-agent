import { NextResponse } from 'next/server';
import { runSyncPipeline } from '@/lib/scheduler';
import type { SyncResponse } from '@/types';

export async function POST() {
  try {
    console.log('[api/sync] Manual sync triggered');
    const result = await runSyncPipeline();

    const response: SyncResponse = {
      success: true,
      message: `Sync complete — ${result.jobsSaved} jobs saved to ${result.excelFile}`,
      jobsFound: result.jobsFound,
    };

    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/sync] Failed:', message);
    return NextResponse.json(
      { success: false, message } satisfies SyncResponse,
      { status: 500 }
    );
  }
}
