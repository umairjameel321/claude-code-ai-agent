import { NextRequest, NextResponse } from 'next/server';
import { readLatestJobs } from '@/lib/excelStore';
import type { JobsResponse } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const category = searchParams.get('category')?.toLowerCase() || '';
    const seniority = searchParams.get('seniority')?.toLowerCase() || '';
    const source = searchParams.get('source')?.toLowerCase() || '';

    const allJobs = await readLatestJobs();

    const filtered = allJobs.filter((job) => {
      if (search) {
        const hay = `${job.title} ${job.company} ${job.skills.join(' ')} ${job.description}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      if (category && !job.category.toLowerCase().includes(category)) return false;
      if (seniority && job.seniorityLevel !== seniority) return false;
      if (source && job.source !== source) return false;
      return true;
    });

    const response: JobsResponse = {
      jobs: filtered,
      total: filtered.length,
      lastSync: null,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error('[api/jobs] Error:', err);
    return NextResponse.json({ error: 'Failed to read jobs' }, { status: 500 });
  }
}
