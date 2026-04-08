'use client';

import { useState, useMemo } from 'react';
import type { Job } from '@/types';

interface JobsTableProps {
  jobs: Job[];
}

const SENIORITY_BADGE: Record<string, string> = {
  senior: 'bg-purple-100 text-purple-700',
  mid: 'bg-blue-100 text-blue-700',
  junior: 'bg-green-100 text-green-700',
  unknown: 'bg-gray-100 text-gray-500',
};

const PAGE_SIZE = 20;

export function JobsTable({ jobs }: JobsTableProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [seniority, setSeniority] = useState('');
  const [page, setPage] = useState(1);

  // Unique categories for filter dropdown
  const categories = useMemo(
    () => ['', ...Array.from(new Set(jobs.map((j) => j.category))).sort()],
    [jobs]
  );

  // Client-side filtering
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return jobs.filter((job) => {
      if (q) {
        const hay = `${job.title} ${job.company} ${job.skills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category && job.category !== category) return false;
      if (seniority && job.seniorityLevel !== seniority) return false;
      return true;
    });
  }, [jobs, search, category, seniority]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetPage = () => setPage(1);

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-gray-100 flex flex-wrap gap-3 items-center">
        <input
          type="text"
          placeholder="Search jobs, companies, skills..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); resetPage(); }}
          className="flex-1 min-w-48 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); resetPage(); }}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          {categories.filter(Boolean).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={seniority}
          onChange={(e) => { setSeniority(e.target.value); resetPage(); }}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Levels</option>
          <option value="senior">Senior</option>
          <option value="mid">Mid</option>
          <option value="junior">Junior</option>
        </select>
        <span className="text-xs text-gray-500 ml-auto">
          {filtered.length} jobs
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Title', 'Company', 'Location', 'Skills', 'Salary', 'Level', 'Posted', ''].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-gray-400">
                  No jobs found. Try adjusting the filters or run a sync.
                </td>
              </tr>
            ) : (
              paged.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 max-w-xs">
                    <div className="font-medium text-gray-900 truncate">{job.title}</div>
                    <div className="text-xs text-gray-400 mt-0.5 truncate">{job.category}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{job.company}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">{job.location}</td>
                  <td className="px-4 py-3 max-w-48">
                    <div className="flex flex-wrap gap-1">
                      {job.skills.slice(0, 4).map((s) => (
                        <span key={s} className="bg-blue-50 text-blue-700 text-xs px-1.5 py-0.5 rounded-md">
                          {s}
                        </span>
                      ))}
                      {job.skills.length > 4 && (
                        <span className="text-xs text-gray-400">+{job.skills.length - 4}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                    {job.salary || '—'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${SENIORITY_BADGE[job.seniorityLevel]}`}>
                      {job.seniorityLevel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                    {job.postedAt ? new Date(job.postedAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-xs font-medium whitespace-nowrap"
                    >
                      Apply →
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              ← Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
