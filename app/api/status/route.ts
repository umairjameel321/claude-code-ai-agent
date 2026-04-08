import { NextResponse } from 'next/server';
import { readIndex } from '@/lib/excelStore';

export async function GET() {
  try {
    const index = readIndex();

    return NextResponse.json({
      lastSync: index.lastSync,
      nextSync: index.nextSync,
      totalRuns: index.runs.length,
      lastRun: index.runs[0] ?? null,
      recentRuns: index.runs.slice(0, 5),
    });
  } catch (err) {
    console.error('[api/status] Error:', err);
    return NextResponse.json({ error: 'Failed to read status' }, { status: 500 });
  }
}
