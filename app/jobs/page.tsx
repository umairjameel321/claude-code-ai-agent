/**
 * Jobs page — Server Component that loads all jobs, renders client JobsTable.
 */

import Link from 'next/link';
import { readLatestJobs, readIndex } from '@/lib/excelStore';
import { JobsTable } from '@/components/JobsTable';

export default async function JobsPage() {
  const [jobs, index] = await Promise.all([
    readLatestJobs(),
    Promise.resolve(readIndex()),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-400 hover:text-gray-600 text-sm">
              ← Dashboard
            </Link>
            <span className="text-gray-200">|</span>
            <h1 className="text-base font-bold text-gray-900">All Remote IT Jobs</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">
              {jobs.length} jobs · Last sync:{' '}
              {index.lastSync
                ? new Date(index.lastSync).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Never'}
            </span>
            <a
              href="/api/export"
              className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 font-medium"
            >
              ⬇️ Export Excel
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <JobsTable jobs={jobs} />
      </main>
    </div>
  );
}
